/* ==========================================================================
   Znap- osu! Setup Website - Application Configuration
   ========================================================================== */

// @ts-check

/** @type {import('./types.js').SiteConfig} */
export const SITE_CONFIG = {
    // Profile & Social Reference
    profile: {
        username: "Znap-",
        lastUpdate: "19 December 2026",
        avatarUrl: "https://a.ppy.sh/22919575",
        avatarFallback: "avatar.jpg",
        socials: {
            osuProfileUrl: "https://osu.ppy.sh/users/22919575",
            tiktokUrl: "https://www.tiktok.com/@znapppp_",
            xUrl: "https://x.com/znapppp_",
            discordTag: "Salmoneverydayplss"
        }
    },

    // Tablet Configuration
    tablet: {
        device: "Wacom CTL-472",
        area: "49 mm x 32.5 mm",
        driverName: "OpenTabletDriver v0.6.7",
        driverDownloadUrl: "https://github.com/OpenTabletDriver/OpenTabletDriver/releases",
        firmware: "700 Hz (position only)",
        firmwareUrl: "https://xstarry.dev/firmware",
        previewImage: "picture/tablet/tablet-area.png",
        previewAlt: "Wacom CTL-472 Tablet Settings"
    },

    // Keyboard Configuration
    keyboard: {
        device: "Keychron C75 TMR",
        keybind: "Ring / Index (Z, C)",
        actuationPoint: "0.3 mm",
        rapidTrigger: "0.5 mm",
        previewImage: "picture/keyboard/Screenshot 2026-08-23 231651.webp",
        previewAlt: "Keychron C75 Keyboard Settings"
    },

    // Monitor Configuration
    monitor: {
        device: "LG ULTRAGEAR 24GS60F-B",
        refreshRate: "180 Hz",
        resolution: "1920 x 1080 (FHD)"
    },

    // Audio Configuration
    audio: {
        device: "Apple EarPods",
        connector: "USB-C",
        type: "Earbud Wired"
    },

    // Skins Configuration
    skins: {
        driveFolderUrl: "https://drive.google.com/drive/folders/1NQAOlXTy9oibloNPvzCS4ZRdHu3fjedv?usp=drive_link",
        items: [
            {
                name: "nm Znap- edit",
                current: true,
                downloadUrl: "https://drive.google.com/file/d/1AYTPQPESxLWmqlJs0FZnAdfOQgP8gUKn/view?usp=drive_link",
                slides: [
                    { src: "picture/skin/nm-znap-ver2/gameplay.webp", label: "Gameplay", alt: "nm Znap- edit Gameplay" },
                    { src: "picture/skin/nm-znap-ver2/songselect.webp", label: "Song Select", alt: "nm Znap- edit Song Select" },
                    { src: "picture/skin/nm-znap-ver2/result.webp", label: "Results UI", alt: "nm Znap- edit Results UI" }
                ]
            },
            {
                name: "Rafis but Znap-",
                downloadUrl: "https://drive.google.com/file/d/1h10L-AEE1tHME-Ii9R3duRUAiO4P9QoY/view?usp=drive_link",
                slides: [
                    { src: "picture/skin/rafis-but-znap/gameplay.webp", label: "Gameplay", alt: "Rafis but Znap- Gameplay" },
                    { src: "picture/skin/rafis-but-znap/songselect.webp", label: "Song Select", alt: "Rafis but Znap- Song Select" },
                    { src: "picture/skin/rafis-but-znap/result.webp", label: "Results UI", alt: "Rafis but Znap- Results UI" }
                ]
            },
            {
                name: "ericambing (Znap- edit)",
                downloadUrl: "https://drive.google.com/file/d/14sdmfnSH2_WS4yi75EOVyqTNTFFRothU/view?usp=drive_link",
                slides: [
                    { src: "picture/skin/ericambing2/gameplay.webp", label: "Gameplay", alt: "ericambing (Znap- edit) Gameplay" },
                    { src: "picture/skin/ericambing2/songselect.webp", label: "Song Select", alt: "ericambing (Znap- edit) Song Select" },
                    { src: "picture/skin/ericambing2/result.webp", label: "Results UI", alt: "ericambing (Znap- edit) Results UI" }
                ]
            }
        ]
    },

    // tosu Overlays Configuration
    overlays: {
        githubUrl: "https://github.com/znapppp/Znap-OsuBackground",
        tosuDownloadUrl: "https://github.com/tosuapp/tosu/releases",
        items: [
            {
                name: "Znap-OsuBackground",
                description: "Designed for players using letterboxed / non-fullscreen resolutions (e.g., playing at 1440x900 on a 1920x1080 monitor with black borders). Fills the empty border space with dynamic beatmap artwork or music videos, featuring customizable background dimming and video toggles via config.",
                downloadUrl: "https://github.com/znapppp/Znap-OsuBackground/archive/refs/heads/main.zip",
                videoPreviewUrl: "https://drive.google.com/file/d/1B7kju2izmLIfe_iq1cu05M1qIrqgbPBp/view?usp=drive_link",
                sourceRefUrl: "https://github.com/Citrusis/OBSDecoratePack",
                sourceRefName: "Citrusis/OBSDecoratePack",
                specs: [
                    { label: "Compatible with", value: "tosu" },
                    { label: "Target screen", value: "1440x900 on 1080p" },
                    { label: "Key features", value: "Dynamic BG & Video / Custom Dim" }
                ],
                previewImg: "picture/overlay/preview_poster.webp",
                previewVideo: "picture/overlay/vdo/preview_vdo.mp4"
            }
        ]
    }
};
