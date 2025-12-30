// SEO Optimization for ARTN LABS

class SEOOptimizer {
    constructor() {
        this.config = {
            siteName: 'ARTN LABS',
            siteUrl: 'https://artnlabs.shop',
            defaultImage: '/assets/images/og-image.jpg',
            twitterHandle: '@artnlabs',
            fbAppId: ''
        };
        
        this.init();
    }

    init() {
        this.optimizeMetaTags();
        this.optimizeImages();
        this.optimizeLinks();
        this.optimizeHeadings();
        this.optimizeSemantics();
        this.injectStructuredData();
        this.setupCanonicalUrls();
        this.optimizeSocialSharing();
        this.setupBreadcrumbs();
    }

    optimizeMetaTags() {
        // Set viewport meta tag if missing
        let viewportMeta = document.querySelector('meta[name="viewport"]');
        if (!viewportMeta) {
            viewportMeta = document.createElement('meta');
            viewportMeta.name = 'viewport';
            viewportMeta.content = 'width=device-width, initial-scale=1.0';
            document.head.appendChild(viewportMeta);
        }

        // Set charset meta tag if missing
        let charsetMeta = document.querySelector('meta[charset]');
        if (!charsetMeta) {
            charsetMeta = document.createElement('meta');
            charsetMeta.setAttribute('charset', 'UTF-8');
            document.head.insertBefore(charsetMeta, document.head.firstChild);
        }

        // Set description meta tag if missing
        let descriptionMeta = document.querySelector('meta[name="description"]');
        if (!descriptionMeta) {
            const firstParagraph = document.querySelector('main p, .hero-description, .section p');
            if (firstParagraph) {
                const description = firstParagraph.textContent.substring(0, 160);
                descriptionMeta = document.createElement('meta');
                descriptionMeta.name = 'description';
                descriptionMeta.content = description;
                document.head.appendChild(descriptionMeta);
            }
        }

        // Set robots meta tag
        let robotsMeta = document.querySelector('meta[name="robots"]');
        if (!robotsMeta) {
            robotsMeta = document.createElement('meta');
            robotsMeta.name = 'robots';
            robotsMeta.content = 'index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1';
            document.head.appendChild(robotsMeta);
        }

        // Set theme-color meta tag
        let themeColorMeta = document.querySelector('meta[name="theme-color"]');
        if (!themeColorMeta) {
            themeColorMeta = document.createElement('meta');
            themeColorMeta.name = 'theme-color';
            themeColorMeta.content = '#6366f1';
            document.head.appendChild(themeColorMeta);
        }
    }

    optimizeImages() {
        const images = document.querySelectorAll('img:not([loading])');
        images.forEach(img => {
            // Add lazy loading
            img.setAttribute('loading', 'lazy');
            
            // Add width and height if missing
            if (!img.hasAttribute('width') || !img.hasAttribute('height')) {
                const naturalWidth = img.naturalWidth || 800;
                const naturalHeight = img.naturalHeight || 600;
                img.setAttribute('width', naturalWidth);
                img.setAttribute('height', naturalHeight);
            }
            
            // Add alt text if missing
            if (!img.hasAttribute('alt') || img.alt === '') {
                // Try to generate alt text from context
                const context = this.getImageContext(img);
                img.setAttribute('alt', context || 'ARTN LABS AI Development');
            }
            
            // Convert to WebP if supported
            this.convertToWebP(img);
        });
    }

    getImageContext(img) {
        // Get image context from surrounding content
        const parent = img.parentElement;
        
        // Check for figcaption
        const figcaption = parent.querySelector('figcaption');
        if (figcaption) {
            return figcaption.textContent;
        }
        
        // Check for adjacent headings
        const prevHeading = img.previousElementSibling?.tagName.match(/^H[1-6]$/) ? 
            img.previousElementSibling.textContent : null;
        if (prevHeading) {
            return prevHeading;
        }
        
        // Check for data attributes
        const dataAlt = img.getAttribute('data-alt');
        if (dataAlt) {
            return dataAlt;
        }
        
        // Extract from filename
        const src = img.src;
        const filename = src.split('/').pop().split('.')[0];
        const words = filename.split(/[-_]/).map(word => 
            word.charAt(0).toUpperCase() + word.slice(1)
        ).join(' ');
        
        return words || 'ARTN LABS AI Development Services';
    }

    convertToWebP(img) {
        // In a real implementation, this would check WebP support
        // and replace image sources with WebP versions
        if (typeof Image === 'undefined') return;
        
        const src = img.src;
        if (!src.includes('.webp') && !src.includes('data:') && !src.includes('http')) {
            // This is where you'd implement WebP conversion
            // For now, we just mark images for optimization
            img.dataset.optimize = 'true';
        }
    }

    optimizeLinks() {
        const links = document.querySelectorAll('a[href]:not([rel])');
        links.forEach(link => {
            const href = link.href;
            
            // Add rel attributes for external links
            if (href.startsWith('http') && !href.includes(window.location.hostname)) {
                link.setAttribute('rel', 'noopener noreferrer nofollow');
                link.setAttribute('target', '_blank');
            }
            
            // Add title if missing
            if (!link.hasAttribute('title')) {
                const text = link.textContent.trim();
                if (text) {
                    link.setAttribute('title', text);
                }
            }
        });
        
        // Ensure internal links are relative
        const internalLinks = document.querySelectorAll(`a[href^="${window.location.origin}"]`);
        internalLinks.forEach(link => {
            const url = new URL(link.href);
            link.href = url.pathname + url.search + url.hash;
        });
    }

    optimizeHeadings() {
        // Ensure proper heading hierarchy
        const headings = document.querySelectorAll('h1, h2, h3, h4, h5, h6');
        const headingLevels = [];
        
        headings.forEach((heading, index) => {
            const level = parseInt(heading.tagName.charAt(1));
            
            // Add ID for anchor links
            if (!heading.id) {
                const id = this.generateHeadingId(heading.textContent, index);
                heading.id = id;
            }
            
            headingLevels.push(level);
        });
        
        // Check for missing H1
        const h1Count = document.querySelectorAll('h1').length;
        if (h1Count === 0) {
            console.warn('No H1 heading found on page');
        } else if (h1Count > 1) {
            console.warn('Multiple H1 headings found on page');
        }
    }

    generateHeadingId(text, index) {
        return text
            .toLowerCase()
            .replace(/[^\w\s-]/g, '')
            .replace(/[\s_-]+/g, '-')
            .replace(/^-+|-+$/g, '') + '-' + index;
    }

    optimizeSemantics() {
        // Add ARIA labels where needed
        const buttons = document.querySelectorAll('button:not([aria-label])');
        buttons.forEach(button => {
            if (!button.textContent.trim() && button.querySelector('img, svg, .icon')) {
                const context = this.getButtonContext(button);
                button.setAttribute('aria-label', context || 'Button');
            }
        });
        
        // Add main landmark if missing
        if (!document.querySelector('main')) {
            const mainContent = document.querySelector('.container, .content, #content');
            if (mainContent) {
                const main = document.createElement('main');
                mainContent.parentNode.insertBefore(main, mainContent);
                main.appendChild(mainContent);
            }
        }
        
        // Add navigation landmark if missing
        const navs = document.querySelectorAll('nav');
        navs.forEach((nav, index) => {
            if (index === 0 && !nav.hasAttribute('aria-label')) {
                nav.setAttribute('aria-label', 'Main Navigation');
            }
        });
        
        // Add skip to content link
        this.addSkipToContentLink();
    }

    getButtonContext(button) {
        // Get button context from surrounding content
        const parent = button.parentElement;
        const siblingText = Array.from(parent.children)
            .filter(el => el !== button && el.textContent)
            .map(el => el.textContent.trim())
            .join(' ');
        
        if (siblingText) {
            return siblingText.substring(0, 50);
        }
        
        // Check for data attributes
        const dataLabel = button.getAttribute('data-label');
        if (dataLabel) {
            return dataLabel;
        }
        
        return 'Interactive Element';
    }

    addSkipToContentLink() {
        const skipLink = document.createElement('a');
        skipLink.href = '#main-content';
        skipLink.className = 'skip-to-content';
        skipLink.textContent = 'Skip to main content';
        skipLink.style.cssText = `
            position: absolute;
            top: -40px;
            left: 0;
            background: #6366f1;
            color: white;
            padding: 8px;
            z-index: 10000;
            text-decoration: none;
        `;
        
        skipLink.addEventListener('focus', () => {
            skipLink.style.top = '0';
        });
        
        skipLink.addEventListener('blur', () => {
            skipLink.style.top = '-40px';
        });
        
        document.body.insertBefore(skipLink, document.body.firstChild);
        
        // Add target for skip link
        const main = document.querySelector('main');
        if (main && !main.id) {
            main.id = 'main-content';
        }
    }

    injectStructuredData() {
        // Inject JSON-LD structured data
        const pageType = this.getPageType();
        const structuredData = this.generateStructuredData(pageType);
        
        if (structuredData) {
            const script = document.createElement('script');
            script.type = 'application/ld+json';
            script.textContent = JSON.stringify(structuredData, null, 2);
            document.head.appendChild(script);
        }
    }

    getPageType() {
        const path = window.location.pathname;
        
        if (path === '/' || path.includes('index')) return 'homepage';
        if (path.includes('about')) return 'about';
        if (path.includes('services')) return 'services';
        if (path.includes('features')) return 'features';
        if (path.includes('marketplace')) return 'product';
        if (path.includes('blog')) return 'blog';
        if (path.includes('contact')) return 'contact';
        if (path.includes('faq')) return 'faq';
        
        return 'webpage';
    }

    generateStructuredData(pageType) {
        const baseData = {
            "@context": "https://schema.org",
            "@type": "Organization",
            "name": "ARTN LABS",
            "url": this.config.siteUrl,
            "logo": `${this.config.siteUrl}/assets/images/logo.jpg`,
            "description": "Premium AI development agency creating futuristic websites and applications",
            "address": {
                "@type": "PostalAddress",
                "addressLocality": "East Champaran",
                "addressRegion": "Bihar",
                "addressCountry": "India"
            },
            "contactPoint": {
                "@type": "ContactPoint",
                "telephone": "+91-7324980654",
                "contactType": "customer service",
                "email": "support@artnlabs.shop",
                "availableLanguage": "English"
            },
            "sameAs": [
                "https://instagram.com/artnlabs",
                "https://youtube.com/@artnlabs"
            ]
        };
        
        switch (pageType) {
            case 'homepage':
                return {
                    "@context": "https://schema.org",
                    "@type": "WebSite",
                    "name": "ARTN LABS",
                    "url": this.config.siteUrl,
                    "potentialAction": {
                        "@type": "SearchAction",
                        "target": `${this.config.siteUrl}/search?q={search_term_string}`,
                        "query-input": "required name=search_term_string"
                    }
                };
                
            case 'services':
                return {
                    "@context": "https://schema.org",
                    "@type": "Service",
                    "serviceType": "AI Development",
                    "provider": baseData,
                    "areaServed": "Worldwide",
                    "hasOfferCatalog": {
                        "@type": "OfferCatalog",
                        "name": "AI Development Services",
                        "itemListElement": [
                            {
                                "@type": "Offer",
                                "itemOffered": {
                                    "@type": "Service",
                                    "name": "AI Website Development"
                                }
                            },
                            {
                                "@type": "Offer",
                                "itemOffered": {
                                    "@type": "Service",
                                    "name": "Mobile App Development"
                                }
                            }
                        ]
                    }
                };
                
            case 'blog':
                const articles = Array.from(document.querySelectorAll('.blog-card')).slice(0, 3).map(card => {
                    const title = card.querySelector('.blog-title')?.textContent || 'Blog Post';
                    const url = card.querySelector('a')?.href || window.location.href;
                    const date = card.querySelector('.blog-date')?.textContent || new Date().toISOString();
                    
                    return {
                        "@type": "BlogPosting",
                        "headline": title,
                        "url": url,
                        "datePublished": date
                    };
                });
                
                return {
                    "@context": "https://schema.org",
                    "@type": "Blog",
                    "name": "ARTN LABS Blog",
                    "description": "Latest AI insights, tutorials, and news",
                    "publisher": baseData,
                    "blogPost": articles
                };
                
            default:
                return baseData;
        }
    }

    setupCanonicalUrls() {
        // Add canonical URL
        let canonicalLink = document.querySelector('link[rel="canonical"]');
        if (!canonicalLink) {
            canonicalLink = document.createElement('link');
            canonicalLink.rel = 'canonical';
            canonicalLink.href = window.location.href.split('?')[0]; // Remove query params
            document.head.appendChild(canonicalLink);
        }
        
        // Add hreflang for multilingual support (if needed)
        this.addHreflangLinks();
    }

    addHreflangLinks() {
        // For multilingual sites, add hreflang links
        // Currently supporting English only
        const hreflangLink = document.createElement('link');
        hreflangLink.rel = 'alternate';
        hreflangLink.hreflang = 'en';
        hreflangLink.href = window.location.href;
        document.head.appendChild(hreflangLink);
        
        // Add x-default
        const defaultLink = document.createElement('link');
        defaultLink.rel = 'alternate';
        defaultLink.hreflang = 'x-default';
        defaultLink.href = window.location.href;
        document.head.appendChild(defaultLink);
    }

    optimizeSocialSharing() {
        // Add Open Graph meta tags
        this.addOpenGraphTags();
        
        // Add Twitter Card meta tags
        this.addTwitterCardTags();
    }

    addOpenGraphTags() {
        const tags = {
            'og:title': document.title,
            'og:description': document.querySelector('meta[name="description"]')?.content || 
                              'Premium AI development agency creating futuristic websites and applications',
            'og:url': window.location.href,
            'og:type': 'website',
            'og:site_name': this.config.siteName,
            'og:image': `${this.config.siteUrl}${this.config.defaultImage}`,
            'og:image:width': '1200',
            'og:image:height': '630',
            'og:locale': 'en_US'
        };
        
        Object.entries(tags).forEach(([property, content]) => {
            if (content) {
                let tag = document.querySelector(`meta[property="${property}"]`);
                if (!tag) {
                    tag = document.createElement('meta');
                    tag.setAttribute('property', property);
                    document.head.appendChild(tag);
                }
                tag.content = content;
            }
        });
    }

    addTwitterCardTags() {
        const tags = {
            'twitter:card': 'summary_large_image',
            'twitter:site': this.config.twitterHandle,
            'twitter:creator': this.config.twitterHandle,
            'twitter:title': document.title,
            'twitter:description': document.querySelector('meta[name="description"]')?.content || 
                                   'Premium AI development agency',
            'twitter:image': `${this.config.siteUrl}${this.config.defaultImage}`
        };
        
        Object.entries(tags).forEach(([name, content]) => {
            if (content) {
                let tag = document.querySelector(`meta[name="${name}"]`);
                if (!tag) {
                    tag = document.createElement('meta');
                    tag.name = name;
                    document.head.appendChild(tag);
                }
                tag.content = content;
            }
        });
    }

    setupBreadcrumbs() {
        // Add breadcrumb structured data
        const breadcrumbItems = this.generateBreadcrumbs();
        
        if (breadcrumbItems.length > 1) {
            const breadcrumbData = {
                "@context": "https://schema.org",
                "@type": "BreadcrumbList",
                "itemListElement": breadcrumbItems.map((item, index) => ({
                    "@type": "ListItem",
                    "position": index + 1,
                    "name": item.name,
                    "item": item.url
                }))
            };
            
            const script = document.createElement('script');
            script.type = 'application/ld+json';
            script.textContent = JSON.stringify(breadcrumbData, null, 2);
            document.head.appendChild(script);
            
            // Also add visible breadcrumbs if needed
            this.addVisibleBreadcrumbs(breadcrumbItems);
        }
    }

    generateBreadcrumbs() {
        const path = window.location.pathname;
        const segments = path.split('/').filter(segment => segment);
        
        const breadcrumbs = [
            { name: 'Home', url: this.config.siteUrl }
        ];
        
        let currentUrl = this.config.siteUrl;
        
        segments.forEach(segment => {
            currentUrl += '/' + segment;
            const name = this.getBreadcrumbName(segment);
            breadcrumbs.push({ name, url: currentUrl });
        });
        
        return breadcrumbs;
    }

    getBreadcrumbName(segment) {
        const names = {
            'about': 'About Us',
            'services': 'Services',
            'features': 'Features',
            'marketplace': 'Marketplace',
            'blog': 'Blog',
            'contact': 'Contact',
            'faq': 'FAQ',
            'privacy-policy': 'Privacy Policy',
            'terms-conditions': 'Terms & Conditions'
        };
        
        return names[segment] || 
               segment.split('-').map(word => 
                   word.charAt(0).toUpperCase() + word.slice(1)
               ).join(' ');
    }

    addVisibleBreadcrumbs(items) {
        // Add visible breadcrumb navigation if main content exists
        const main = document.querySelector('main');
        if (main && items.length > 1) {
            const breadcrumbNav = document.createElement('nav');
            breadcrumbNav.setAttribute('aria-label', 'Breadcrumb');
            breadcrumbNav.className = 'breadcrumb';
            breadcrumbNav.style.cssText = `
                padding: 10px 0;
                margin-bottom: 20px;
                font-size: 0.875rem;
                color: var(--gray);
            `;
            
            const list = document.createElement('ol');
            list.style.cssText = `
                list-style: none;
                padding: 0;
                margin: 0;
                display: flex;
                flex-wrap: wrap;
                gap: 10px;
            `;
            
            items.forEach((item, index) => {
                const listItem = document.createElement('li');
                listItem.style.display = 'inline';
                
                if (index === items.length - 1) {
                    // Current page
                    listItem.innerHTML = `<span aria-current="page">${item.name}</span>`;
                } else {
                    // Link to page
                    const link = document.createElement('a');
                    link.href = item.url;
                    link.textContent = item.name;
                    listItem.appendChild(link);
                    
                    // Add separator
                    if (index < items.length - 1) {
                        listItem.innerHTML += ' › ';
                    }
                }
                
                list.appendChild(listItem);
            });
            
            breadcrumbNav.appendChild(list);
            main.insertBefore(breadcrumbNav, main.firstChild);
        }
    }

    // Public API
    optimizePage() {
        // Run all optimizations
        this.init();
    }

    generateSitemap() {
        // This would generate a dynamic sitemap
        // In production, this would be server-side
        console.log('Sitemap generation would happen server-side');
    }

    generateRobotsTxt() {
        // This would generate robots.txt rules
        console.log('robots.txt generation would happen server-side');
    }
}

// Initialize SEO optimizer
document.addEventListener('DOMContentLoaded', () => {
    window.seoOptimizer = new SEOOptimizer();
    
    // Re-optimize when dynamic content loads
    if (typeof MutationObserver !== 'undefined') {
        const observer = new MutationObserver((mutations) => {
            mutations.forEach((mutation) => {
                if (mutation.type === 'childList' && mutation.addedNodes.length > 0) {
                    // Re-run image optimization for new content
                    window.seoOptimizer.optimizeImages();
                }
            });
        });
        
        observer.observe(document.body, {
            childList: true,
            subtree: true
        });
    }
});

// Export for module usage
if (typeof module !== 'undefined' && module.exports) {
    module.exports = SEOOptimizer;
}