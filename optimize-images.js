const sharp = require('sharp');
const fs = require('fs');
const path = require('path');

// Configuration
const IMAGES_DIR = path.join(__dirname, 'public-website', 'assets', 'images');
const OUTPUT_DIR = path.join(__dirname, 'public-website', 'assets', 'images', 'optimized');

// Ensure output directory exists
if (!fs.existsSync(OUTPUT_DIR)) {
    fs.mkdirSync(OUTPUT_DIR, { recursive: true });
}

// Image optimization settings
const OPTIMIZATION_SETTINGS = {
    // For hero images
    hero: {
        widths: [1920, 1280, 640],
        quality: 80,
        format: 'webp'
    },
    // For regular images
    regular: {
        widths: [1200, 800, 400],
        quality: 85,
        format: 'webp'
    },
    // For thumbnails
    thumbnail: {
        widths: [400, 200],
        quality: 90,
        format: 'webp'
    }
};

async function optimizeImage(inputPath, outputDir, settings) {
    const filename = path.basename(inputPath, path.extname(inputPath));
    
    for (const width of settings.widths) {
        const outputFilename = `${filename}-${width}w.${settings.format}`;
        const outputPath = path.join(outputDir, outputFilename);
        
        try {
            await sharp(inputPath)
                .resize(width, null, { withoutEnlargement: true })
                .webp({ quality: settings.quality })
                .toFile(outputPath);
            
            console.log(`✓ Created: ${outputFilename} (${width}w)`);
            
            // Also create JPEG fallback
            const jpegOutputPath = outputPath.replace('.webp', '.jpg');
            await sharp(inputPath)
                .resize(width, null, { withoutEnlargement: true })
                .jpeg({ quality: settings.quality - 10 })
                .toFile(jpegOutputPath);
                
            console.log(`✓ Created: ${filename}-${width}w.jpg (fallback)`);
            
        } catch (error) {
            console.error(`Error processing ${filename} at ${width}w:`, error.message);
        }
    }
}

async function generateImageSizes() {
    console.log('📸 Starting image optimization...\n');
    
    // Define which images to process with which settings
    const imagesToProcess = [
        {
            input: path.join(IMAGES_DIR, 'hero.jpg'),
            settings: OPTIMIZATION_SETTINGS.hero,
            required: false
        },
        {
            input: path.join(IMAGES_DIR, 'owner.jpg'),
            settings: OPTIMIZATION_SETTINGS.regular,
            required: false
        },
        {
            input: path.join(IMAGES_DIR, 'logo.jpg'),
            settings: OPTIMIZATION_SETTINGS.regular,
            required: false
        }
    ];
    
    // Process each image
    for (const image of imagesToProcess) {
        if (fs.existsSync(image.input)) {
            console.log(`Processing: ${path.basename(image.input)}`);
            await optimizeImage(image.input, OUTPUT_DIR, image.settings);
            console.log();
        } else if (image.required) {
            console.warn(`⚠️ Missing required image: ${path.basename(image.input)}`);
            console.warn('Please add this image to continue.');
        } else {
            console.log(`ℹ️ Optional image not found: ${path.basename(image.input)}`);
        }
    }
    
    // Generate placeholder images if needed
    await generatePlaceholders();
    
    console.log('✅ Image optimization complete!');
    console.log(`Output directory: ${OUTPUT_DIR}`);
}

async function generatePlaceholders() {
    console.log('Generating placeholder images...');
    
    const placeholderColors = {
        hero: '#6366f1',
        card: '#8b5cf6',
        avatar: '#06b6d4'
    };
    
    for (const [name, color] of Object.entries(placeholderColors)) {
        const svg = `
            <svg width="800" height="600" xmlns="http://www.w3.org/2000/svg">
                <rect width="100%" height="100%" fill="${color}"/>
                <text x="50%" y="50%" font-family="Arial" font-size="24" fill="white" 
                      text-anchor="middle" dy=".3em">${name.toUpperCase()} PLACEHOLDER</text>
            </svg>
        `;
        
        const outputPath = path.join(OUTPUT_DIR, `${name}-placeholder.jpg`);
        
        await sharp(Buffer.from(svg))
            .jpeg({ quality: 90 })
            .toFile(outputPath);
        
        console.log(`✓ Created placeholder: ${name}-placeholder.jpg`);
    }
}

// Generate responsive image HTML snippet
function generateResponsiveImageHTML(src, alt, className = '') {
    const filename = path.basename(src, path.extname(src));
    
    return `
    <picture>
        <source 
            type="image/webp" 
            srcset="
                assets/images/optimized/${filename}-1920w.webp 1920w,
                assets/images/optimized/${filename}-1280w.webp 1280w,
                assets/images/optimized/${filename}-640w.webp 640w
            "
            sizes="(max-width: 640px) 100vw, (max-width: 1280px) 100vw, 1920px"
        >
        <source 
            type="image/jpeg" 
            srcset="
                assets/images/optimized/${filename}-1920w.jpg 1920w,
                assets/images/optimized/${filename}-1280w.jpg 1280w,
                assets/images/optimized/${filename}-640w.jpg 640w
            "
            sizes="(max-width: 640px) 100vw, (max-width: 1280px) 100vw, 1920px"
        >
        <img 
            src="assets/images/optimized/${filename}-1920w.jpg" 
            alt="${alt}"
            class="${className}"
            loading="lazy"
            width="1920"
            height="1080"
        >
    </picture>
    `;
}

// Create an image manifest file
function createImageManifest() {
    const manifest = {
        images: {
            hero: {
                webp: [
                    'hero-1920w.webp',
                    'hero-1280w.webp',
                    'hero-640w.webp'
                ],
                jpg: [
                    'hero-1920w.jpg',
                    'hero-1280w.jpg',
                    'hero-640w.jpg'
                ]
            },
            owner: {
                webp: [
                    'owner-1200w.webp',
                    'owner-800w.webp',
                    'owner-400w.webp'
                ],
                jpg: [
                    'owner-1200w.jpg',
                    'owner-800w.jpg',
                    'owner-400w.jpg'
                ]
            },
            logo: {
                webp: [
                    'logo-1200w.webp',
                    'logo-800w.webp',
                    'logo-400w.webp'
                ],
                jpg: [
                    'logo-1200w.jpg',
                    'logo-800w.jpg',
                    'logo-400w.jpg'
                ]
            }
        }
    };
    
    fs.writeFileSync(
        path.join(OUTPUT_DIR, 'manifest.json'),
        JSON.stringify(manifest, null, 2)
    );
    
    console.log('✓ Created image manifest');
}

// Run optimization
if (require.main === module) {
    generateImageSizes()
        .then(() => {
            createImageManifest();
            console.log('\n🎉 All images optimized successfully!');
            console.log('\n💡 Next steps:');
            console.log('1. Replace the placeholder images in public-website/assets/images/');
            console.log('2. Run this script again to optimize your actual images');
            console.log('3. Update image references in HTML files to use optimized versions');
        })
        .catch(error => {
            console.error('Error during optimization:', error);
            process.exit(1);
        });
}

module.exports = {
    optimizeImage,
    generateResponsiveImageHTML
};