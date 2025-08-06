/**
 * @fileoverview Accordion Builder Module
 * Responsible for constructing the accordion menu structure.
 */

console.log('🚀 [Accordion Builder] Module loading...');

import { log } from '@common/js/other/00200-all-common.js';
import authCore from '@common/js/auth/00175-auth-core.js';

/**
 * Builds and manages accordion menu structures
 */
export class AccordionBuilder {
    constructor() {
        log('[Accordion Builder] Instance created');
    }

    /**
     * Create the accordion menu structure
     * @param {Object} config - Configuration object
     * @returns {HTMLElement} The constructed accordion menu
     */
    createAccordionStructure(config) {
        log('[Accordion Builder] Creating accordion structure');
        log('[Accordion Builder] Processing sections:', config.sections);

        const menu = document.createElement('div');
        menu.className = 'accordion-menu';

        try {
            if (!Array.isArray(config.sections)) {
                throw new Error('Sections must be an array');
            }

            for (const section of config.sections) {
                if (!section || typeof section !== 'object') {
                    log('[Accordion Builder] Invalid section:', section);
                } else {
                    const sectionElement = this.buildSection(section);
                    if (sectionElement) {
                        menu.appendChild(sectionElement);
                    }
                }
            }

            log('[Accordion Builder] Added sections to container');
            return menu;
        } catch (error) {
            log('[Accordion Builder] Error creating structure:', error);
            throw error;
        }
    }

    /**
     * Build a section of the accordion
     * @param {Object} section - Section configuration
     * @returns {HTMLElement} The constructed section
     */
    buildSection(section) {
        try {
            log('[Accordion Builder] Building section:', section);

            if (!section.id || !section.title) {
                log('[Accordion Builder] Invalid section data:', section);
                return null;
            }

            const sectionElement = document.createElement('div');
            sectionElement.className = 'accordion-section';
            sectionElement.setAttribute('data-section-id', section.id.replace('accordion-button-', ''));

            // Create button
            const button = document.createElement('button');
            button.className = 'accordion-button';
            button.id = section.id;
            button.setAttribute('aria-expanded', 'false');
            button.setAttribute('aria-controls', `accordion-content-${section.id}`);

            // Add icon
            const icon = document.createElement('span');
            icon.className = 'icon';
            icon.textContent = '+';
            button.appendChild(icon);

            // Add title
            const title = document.createElement('span');
            title.className = 'title';
            title.textContent = section.title;
            button.appendChild(title);

            sectionElement.appendChild(button);

            // Create content container
            const content = document.createElement('div');
            content.className = 'accordion-content';
            content.id = `accordion-content-${section.id}`;
            content.setAttribute('aria-hidden', 'true');
            content.setAttribute('role', 'region');
            content.setAttribute('aria-labelledby', section.id);

            // Add links if present
            if (Array.isArray(section.links)) {
                const linksContainer = document.createElement('div');
                linksContainer.className = 'links-container';

                for (const link of section.links) {
                    try {
                        const linkElement = this.createLink(link, section.id);
                        if (linkElement) {
                            linksContainer.appendChild(linkElement);
                        }
                    } catch (error) {
                        log('[Accordion Builder] Error creating link:', error);
                    }
                }

                if (linksContainer.children.length > 0) {
                    content.appendChild(linksContainer);
                }
            }

            // Add subsections if present
            if (section.subsections && typeof section.subsections === 'object') {
                const subsectionsContainer = document.createElement('div');
                subsectionsContainer.className = 'accordion-subsections';

                for (const [id, subsection] of Object.entries(section.subsections)) {
                    try {
                        log('[Accordion Builder] Building subsection:', subsection);
                        const subsectionElement = this.buildSubsection(id, subsection);
                        if (subsectionElement) {
                            subsectionsContainer.appendChild(subsectionElement);
                        }
                    } catch (error) {
                        log('[Accordion Builder] Error building subsection:', error);
                    }
                }

                if (subsectionsContainer.children.length > 0) {
                    content.appendChild(subsectionsContainer);
                }
            }

            sectionElement.appendChild(content);
            log('[Accordion Builder] Section built:', section.id);

            return sectionElement;
        } catch (error) {
            log('[Accordion Builder] Error building section:', error);
            return null;
        }
    }

    /**
     * Build a subsection of the accordion
     * @param {string} id - Subsection ID
     * @param {Object} subsection - Subsection configuration
     * @returns {HTMLElement} The constructed subsection
     */
    buildSubsection(id, subsection) {
        try {
            if (!id || !subsection || !subsection.title) {
                log('[Accordion Builder] Invalid subsection data:', { id, subsection });
                return null;
            }

            const subsectionElement = document.createElement('div');
            subsectionElement.className = 'accordion-subsection';
            subsectionElement.setAttribute('data-section-id', id.replace('accordion-button-', ''));

            // Create button
            const button = document.createElement('button');
            button.className = 'accordion-button';
            button.id = id;
            button.setAttribute('aria-expanded', 'false');
            button.setAttribute('aria-controls', `accordion-content-${id}`);

            // Add icon
            const icon = document.createElement('span');
            icon.className = 'icon';
            icon.textContent = '+';
            button.appendChild(icon);

            // Add title
            const title = document.createElement('span');
            title.className = 'title';
            title.textContent = subsection.title;
            button.appendChild(title);

            subsectionElement.appendChild(button);

            // Create content container
            const content = document.createElement('div');
            content.className = 'accordion-content';
            content.id = `accordion-content-${id}`;
            content.setAttribute('aria-hidden', 'true');
            content.setAttribute('role', 'region');
            content.setAttribute('aria-labelledby', id);

            // Add links if present
            if (Array.isArray(subsection.links)) {
                const linksContainer = document.createElement('div');
                linksContainer.className = 'links-container';

                for (const link of subsection.links) {
                    try {
                        const linkElement = this.createLink(link, id);
                        if (linkElement) {
                            linksContainer.appendChild(linkElement);
                        }
                    } catch (error) {
                        log('[Accordion Builder] Error creating subsection link:', error);
                    }
                }

                if (linksContainer.children.length > 0) {
                    content.appendChild(linksContainer);
                }
            }

            subsectionElement.appendChild(content);
            log('[Accordion Builder] Section built:', id);

            return subsectionElement;
        } catch (error) {
            log('[Accordion Builder] Error building subsection:', error);
            return null;
        }
    }

    /**
     * Create a link element
     * @param {Object} link - Link configuration
     * @param {string} sectionId - Parent section ID
     * @returns {HTMLElement} The constructed link
     */
    createLink(link, sectionId) {
        try {
            if (!link || !link.url) {
                log('[Accordion Builder] Invalid link data:', link);
                return null;
            }

            log('[Accordion Builder] Creating link:', link);

            const linkContainer = document.createElement('div');
            linkContainer.className = 'accordion-link-container';

            const linkElement = document.createElement('a');
            linkElement.href = link.url;
            linkElement.className = 'accordion-link';
            linkElement.setAttribute('data-section', sectionId);

            // Add click handler to the container to capture clicks on the link or its children
            linkContainer.addEventListener('click', async (e) => {
                // Find the actual link element that was clicked or is the parent of the clicked element
                const clickedLink = e.target.closest('.accordion-link');
                if (!clickedLink) {
                    console.log('[Accordion Builder] Click did not originate from a link element.');
                    return; // Exit if the click wasn't on the link or its descendants
                }

                console.log('🖱️ [Accordion Builder] Link container clicked, target link:', { event: e, targetHref: clickedLink.href, timestamp: new Date().toISOString() }); // Log event and href
                try {
                    const href = clickedLink.href; // Get href from the found link
                    console.log('🔗 [Accordion Builder] Extracted href:', href); // Log extracted href

                    // Get the path from the href
                    let urlObject;
                    try {
                        urlObject = new URL(href);
                        console.log('🔗 [Accordion Builder] Parsed URL object:', urlObject); // Log parsed URL
                    } catch (urlError) {
                        console.error('❌ [Accordion Builder] Error parsing URL:', { href, urlError, timestamp: new Date().toISOString() });
                        // Don't necessarily stop execution, let the browser try default behavior? Or prevent?
                        // For now, let's log and see if default behavior still happens.
                        return; // Exit if URL parsing fails, as path extraction will fail.
                    }
                    const path = urlObject.pathname;
                    console.log('🗺️ [Accordion Builder] Extracted path:', path); // Log extracted path

                    // Check if path is public
                    let isPublic = false;
                    try {
                        isPublic = authCore.isPublicPath(path);
                        console.log('🔒 [Accordion Builder] Path public check result:', { path, isPublic, timestamp: new Date().toISOString() });
                    } catch (authError) {
                        console.error('❌ [Accordion Builder] Error checking if path is public:', { path, authError, timestamp: new Date().toISOString() });
                        // Decide how to handle error - maybe assume not public? For now, log and continue.
                    }

                    // Check session
                    let session = null;
                    try {
                        session = authCore.getSession();
                        console.log('👤 [Accordion Builder] Session check result:', { hasSession: !!session, timestamp: new Date().toISOString() });
                    } catch (sessionError) {
                        console.error('❌ [Accordion Builder] Error getting session:', { sessionError, timestamp: new Date().toISOString() });
                        // Decide how to handle error - assume no session? For now, log and continue.
                    }


                    // If not public and no session, prevent navigation and redirect to login
                    if (!isPublic && !session) {
                        console.log('🚫 [Accordion Builder] Preventing default navigation and redirecting to login.', { path, timestamp: new Date().toISOString() });
                        e.preventDefault(); // Stops the link's default navigation
                        try {
                            await authCore.handleNoSession(); // Redirects to login
                            console.log('↪️ [Accordion Builder] handleNoSession completed.', { timestamp: new Date().toISOString() });
                        } catch (redirectError) {
                             console.error('❌ [Accordion Builder] Error during handleNoSession:', { redirectError, timestamp: new Date().toISOString() });
                        }
                    } else {
                         console.log('✅ [Accordion Builder] Allowing default navigation.', { path, isPublic, hasSession: !!session, timestamp: new Date().toISOString() });
                         // Default navigation proceeds here as preventDefault is not called
                    }
                } catch (error) {
                    console.error('❌ [Accordion Builder] Uncaught error in click handler:', { error, message: error.message, stack: error.stack, timestamp: new Date().toISOString() });
                    // Log the error but potentially allow default navigation unless preventDefault was called?
                    // If an error happens before preventDefault, the default action might still occur.
                }
            });


            // Add icon based on link type
            if (link.type) {
                const icon = document.createElement('span');
                icon.className = `link-icon ${link.type}-icon`;
                linkElement.appendChild(icon);
            }

            // Add link text
            const text = document.createElement('span');
            text.className = 'link-text';
            text.textContent = link.title || link.url.split('/').pop();
            linkElement.appendChild(text);

            linkContainer.appendChild(linkElement);
            return linkContainer;
        } catch (error) {
            log('[Accordion Builder] Error creating link:', error);
            return null;
        }
    }
}
