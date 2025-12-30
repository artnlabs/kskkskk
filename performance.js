// Performance Monitoring for ARTN LABS

class PerformanceMonitor {
    constructor() {
        this.metrics = {};
        this.init();
    }

    init() {
        // Only run in production
        if (window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1') {
            return;
        }

        this.setupPerformanceObserver();
        this.setupErrorTracking();
        this.setupResourceTiming();
        this.setupUserTiming();
        this.setupCLS();
        this.setupFID();
        this.setupLCP();
        this.setupTTFB();
        
        // Send initial metrics
        setTimeout(() => this.sendMetrics(), 5000);
    }

    setupPerformanceObserver() {
        if ('PerformanceObserver' in window) {
            // Observe all performance entries
            const observer = new PerformanceObserver((list) => {
                const entries = list.getEntries();
                entries.forEach(entry => {
                    this.trackMetric(entry.entryType, entry);
                });
            });

            try {
                observer.observe({ entryTypes: [
                    'navigation',
                    'resource',
                    'paint',
                    'largest-contentful-paint',
                    'layout-shift',
                    'first-input'
                ]});
            } catch (error) {
                console.warn('PerformanceObserver not fully supported:', error);
            }
        }
    }

    setupErrorTracking() {
        // JavaScript errors
        window.addEventListener('error', (event) => {
            this.trackError({
                type: 'javascript',
                message: event.message,
                filename: event.filename,
                lineno: event.lineno,
                colno: event.colno,
                stack: event.error?.stack
            });
        });

        // Promise rejections
        window.addEventListener('unhandledrejection', (event) => {
            this.trackError({
                type: 'promise',
                reason: event.reason?.toString(),
                stack: event.reason?.stack
            });
        });

        // Resource loading errors
        window.addEventListener('error', (event) => {
            const target = event.target;
            if (target && (target.tagName === 'IMG' || target.tagName === 'SCRIPT' || target.tagName === 'LINK')) {
                this.trackError({
                    type: 'resource',
                    tag: target.tagName,
                    src: target.src || target.href,
                    message: `Failed to load ${target.tagName.toLowerCase()}`
                });
            }
        }, true);
    }

    setupResourceTiming() {
        // Check if resource timing is supported
        if (performance.getEntriesByType) {
            const resources = performance.getEntriesByType('resource');
            resources.forEach(resource => {
                this.trackMetric('resource', {
                    name: resource.name,
                    duration: resource.duration,
                    transferSize: resource.transferSize,
                    initiatorType: resource.initiatorType
                });
            });
        }
    }

    setupUserTiming() {
        // Custom user timing marks and measures
        this.mark('pageLoadStart');
        
        window.addEventListener('load', () => {
            this.mark('pageLoadComplete');
            this.measure('pageLoadTime', 'pageLoadStart', 'pageLoadComplete');
            
            // Report page load performance
            this.reportPageLoad();
        });
    }

    setupCLS() {
        // Cumulative Layout Shift monitoring
        if ('PerformanceObserver' in window) {
            let clsValue = 0;
            let clsEntries = [];
            
            const observer = new PerformanceObserver((list) => {
                for (const entry of list.getEntries()) {
                    if (!entry.hadRecentInput) {
                        clsEntries.push(entry);
                        clsValue += entry.value;
                    }
                }
            });
            
            observer.observe({ type: 'layout-shift', buffered: true });
            
            // Report CLS on visibility change
            document.addEventListener('visibilitychange', () => {
                if (document.visibilityState === 'hidden') {
                    this.trackMetric('cls', {
                        value: clsValue,
                        entries: clsEntries.length
                    });
                }
            });
        }
    }

    setupFID() {
        // First Input Delay monitoring
        if ('PerformanceObserver' in window) {
            const observer = new PerformanceObserver((list) => {
                for (const entry of list.getEntries()) {
                    const delay = entry.processingStart - entry.startTime;
                    this.trackMetric('fid', {
                        value: delay,
                        name: entry.name,
                        target: entry.target?.tagName
                    });
                }
            });
            
            observer.observe({ type: 'first-input', buffered: true });
        }
    }

    setupLCP() {
        // Largest Contentful Paint monitoring
        if ('PerformanceObserver' in window) {
            let lcpValue = 0;
            
            const observer = new PerformanceObserver((list) => {
                const entries = list.getEntries();
                const lastEntry = entries[entries.length - 1];
                lcpValue = lastEntry.renderTime || lastEntry.loadTime;
            });
            
            observer.observe({ type: 'largest-contentful-paint', buffered: true });
            
            // Report LCP on visibility change
            document.addEventListener('visibilitychange', () => {
                if (document.visibilityState === 'hidden') {
                    this.trackMetric('lcp', { value: lcpValue });
                }
            });
        }
    }

    setupTTFB() {
        // Time to First Byte
        const navigationEntry = performance.getEntriesByType('navigation')[0];
        if (navigationEntry) {
            const ttfb = navigationEntry.responseStart - navigationEntry.requestStart;
            this.trackMetric('ttfb', { value: ttfb });
        }
    }

    mark(name) {
        if (performance.mark) {
            performance.mark(name);
        }
    }

    measure(name, startMark, endMark) {
        if (performance.measure) {
            try {
                performance.measure(name, startMark, endMark);
                
                const measure = performance.getEntriesByName(name)[0];
                if (measure) {
                    this.trackMetric('user-timing', {
                        name: name,
                        duration: measure.duration
                    });
                }
            } catch (error) {
                console.warn('Could not measure:', error);
            }
        }
    }

    trackMetric(type, data) {
        if (!this.metrics[type]) {
            this.metrics[type] = [];
        }
        this.metrics[type].push({
            ...data,
            timestamp: Date.now(),
            url: window.location.href,
            userAgent: navigator.userAgent
        });
        
        // Keep only last 100 entries per type
        if (this.metrics[type].length > 100) {
            this.metrics[type] = this.metrics[type].slice(-100);
        }
    }

    trackError(errorData) {
        this.trackMetric('error', {
            ...errorData,
            timestamp: Date.now(),
            url: window.location.href
        });
        
        // Log to console in development
        if (window.location.hostname === 'localhost') {
            console.error('Tracked error:', errorData);
        }
        
        // Send error immediately
        this.sendError(errorData);
    }

    reportPageLoad() {
        const navigationEntry = performance.getEntriesByType('navigation')[0];
        if (!navigationEntry) return;
        
        const loadMetrics = {
            dns: navigationEntry.domainLookupEnd - navigationEntry.domainLookupStart,
            tcp: navigationEntry.connectEnd - navigationEntry.connectStart,
            ssl: navigationEntry.connectEnd - navigationEntry.secureConnectionStart || 0,
            ttfb: navigationEntry.responseStart - navigationEntry.requestStart,
            download: navigationEntry.responseEnd - navigationEntry.responseStart,
            domContentLoaded: navigationEntry.domContentLoadedEventEnd - navigationEntry.fetchStart,
            load: navigationEntry.loadEventEnd - navigationEntry.fetchStart
        };
        
        this.trackMetric('page-load', loadMetrics);
    }

    sendMetrics() {
        if (Object.keys(this.metrics).length === 0) return;
        
        // Prepare data for sending
        const data = {
            metrics: this.metrics,
            page: {
                url: window.location.href,
                referrer: document.referrer,
                timestamp: Date.now()
            },
            user: {
                id: this.getUserId(),
                session: this.getSessionId()
            }
        };
        
        // Send to analytics endpoint
        this.sendToAnalytics(data);
        
        // Clear sent metrics
        this.metrics = {};
        
        // Schedule next send (every 30 seconds)
        setTimeout(() => this.sendMetrics(), 30000);
    }

    sendError(errorData) {
        // Send error immediately to error tracking service
        const errorPayload = {
            error: errorData,
            context: {
                url: window.location.href,
                userAgent: navigator.userAgent,
                timestamp: Date.now()
            }
        };
        
        this.sendToErrorTracking(errorPayload);
    }

    sendToAnalytics(data) {
        // Send to Firebase Analytics or custom endpoint
        if (window.firebase && firebase.analytics) {
            // Send custom events to Firebase Analytics
            Object.entries(data.metrics).forEach(([type, metrics]) => {
                metrics.forEach(metric => {
                    firebase.analytics().logEvent(type, metric);
                });
            });
        } else {
            // Fallback to custom endpoint
            fetch('/api/analytics', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify(data),
                keepalive: true // Send even if page is unloading
            }).catch(() => {
                // Silently fail if analytics can't be sent
            });
        }
    }

    sendToErrorTracking(data) {
        // Send to error tracking service
        const endpoint = '/api/errors';
        
        fetch(endpoint, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify(data),
            keepalive: true
        }).catch(() => {
            // Silently fail if error can't be sent
        });
    }

    getUserId() {
        // Generate or retrieve user ID
        let userId = localStorage.getItem('artn_labs_user_id');
        if (!userId) {
            userId = 'user_' + Math.random().toString(36).substr(2, 9);
            localStorage.setItem('artn_labs_user_id', userId);
        }
        return userId;
    }

    getSessionId() {
        // Generate or retrieve session ID
        let sessionId = sessionStorage.getItem('artn_labs_session_id');
        if (!sessionId) {
            sessionId = 'session_' + Date.now() + '_' + Math.random().toString(36).substr(2, 9);
            sessionStorage.setItem('artn_labs_session_id', sessionId);
        }
        return sessionId;
    }

    // Public API
    trackEvent(category, action, label, value) {
        this.trackMetric('event', {
            category,
            action,
            label,
            value,
            timestamp: Date.now()
        });
        
        // Send event immediately
        if (window.firebase && firebase.analytics) {
            firebase.analytics().logEvent(action, { category, label, value });
        }
    }

    trackPageView(pageName) {
        this.trackMetric('pageview', {
            page: pageName,
            timestamp: Date.now()
        });
        
        if (window.firebase && firebase.analytics) {
            firebase.analytics().logEvent('page_view', { page_name: pageName });
        }
    }

    trackConversion(value, currency = 'USD') {
        this.trackMetric('conversion', {
            value,
            currency,
            timestamp: Date.now()
        });
        
        if (window.firebase && firebase.analytics) {
            firebase.analytics().logEvent('purchase', {
                value,
                currency
            });
        }
    }
}

// Initialize performance monitor
document.addEventListener('DOMContentLoaded', () => {
    window.performanceMonitor = new PerformanceMonitor();
    
    // Track page view
    const pageName = document.title.split('|')[0].trim();
    window.performanceMonitor.trackPageView(pageName);
    
    // Track important user interactions
    document.addEventListener('click', (event) => {
        const target = event.target;
        
        // Track button clicks
        if (target.tagName === 'BUTTON' || target.closest('button')) {
            const button = target.tagName === 'BUTTON' ? target : target.closest('button');
            const text = button.textContent.trim();
            window.performanceMonitor.trackEvent('button', 'click', text);
        }
        
        // Track link clicks
        if (target.tagName === 'A' || target.closest('a')) {
            const link = target.tagName === 'A' ? target : target.closest('a');
            const href = link.href;
            const text = link.textContent.trim();
            window.performanceMonitor.trackEvent('link', 'click', text, href);
        }
    });
    
    // Track form submissions
    document.addEventListener('submit', (event) => {
        const form = event.target;
        const formId = form.id || form.getAttribute('name') || 'unknown';
        window.performanceMonitor.trackEvent('form', 'submit', formId);
    });
    
    // Track lead form submissions specifically
    const leadForm = document.getElementById('leadForm');
    if (leadForm) {
        leadForm.addEventListener('submit', () => {
            window.performanceMonitor.trackConversion(100, 'USD');
        });
    }
});

// Export for module usage
if (typeof module !== 'undefined' && module.exports) {
    module.exports = PerformanceMonitor;
}