class MaterialAnalyzer {
    constructor() {
        this.tooltip = null;
        this.currentElement = null;
        this.hideTimeout = null;
        this.init();
    }

    init() {
        this.createTooltip();
        this.attachEventListeners();
    }

    attachEventListeners() {
        document.addEventListener('mouseover', this.handleMouseOver.bind(this), true);
        document.addEventListener('mouseout', this.handleMouseOut.bind(this), true);
    }

    handleMouseOver(event) {
        const target = event.target;
        
        if (!this.isInExampleViewer(target)) {
            return;
        }

        if (this.hasMaterialClass(target)) {
            event.stopPropagation();
            event.preventDefault();
            
            this.clearHideTimeout();
            this.highlightElement(target);
            this.showTooltip(target, event);
            this.currentElement = target;
        }
    }

    handleMouseOut(event) {
        if (this.currentElement && !this.tooltip.contains(event.relatedTarget)) {
            this.scheduleHideTooltip();
        }
    }

    isInExampleViewer(element) {
        return element.closest('example-viewer') !== null;
    }

    hasMaterialClass(element) {
        return Array.from(element.classList).some(className => className.startsWith('mat-'));
    }

    highlightElement(element) {
        this.removeAllHighlights();
        element.classList.add('mat-analyzer-highlight');
    }

    removeAllHighlights() {
        document.querySelectorAll('.mat-analyzer-highlight').forEach(el => {
            el.classList.remove('mat-analyzer-highlight');
        });
    }

    createTooltip() {
        this.tooltip = document.createElement('div');
        this.tooltip.className = 'mat-analyzer-tooltip';
        this.tooltip.style.display = 'none';
        
        this.tooltip.addEventListener('mouseenter', () => {
            this.clearHideTimeout();
        });
        
        this.tooltip.addEventListener('mouseleave', () => {
            this.scheduleHideTooltip();
        });
        
        document.body.appendChild(this.tooltip);
    }

    showTooltip(element, event) {
        const analysis = this.analyzeMaterialStyles(element);
        if (!analysis || Object.keys(analysis).length === 0) {
            this.hideTooltip();
            return;
        }

        this.tooltip.innerHTML = this.generateTooltipContent(analysis);
        this.positionTooltip(event);
        this.tooltip.style.display = 'block';
    }

    hideTooltip() {
        if (this.tooltip) {
            this.tooltip.style.display = 'none';
            this.removeAllHighlights();
        }
    }

    clearHideTimeout() {
        if (this.hideTimeout) {
            clearTimeout(this.hideTimeout);
            this.hideTimeout = null;
        }
    }

    scheduleHideTooltip() {
        this.clearHideTimeout();
        this.hideTimeout = setTimeout(() => {
            this.hideTooltip();
        }, 300);
    }

    analyzeMaterialStyles(element) {
        const result = {};
        const processedVars = new Set();
        
        const analyzeElement = (el) => {
            const matClasses = Array.from(el.classList).filter(cls => cls.startsWith('mat-'));
            
            matClasses.forEach(className => {
                const computedStyles = window.getComputedStyle(el);
                const cssRules = this.getCSSRulesForClass(className);
                
                cssRules.forEach(rule => {
                    for (let i = 0; i < rule.style.length; i++) {
                        const property = rule.style[i];
                        const value = rule.style.getPropertyValue(property);
                        
                        if (value.includes('var(')) {
                            this.extractVarProperties(value, className, property, result, processedVars);
                        }
                    }
                });
            });
        };

        analyzeElement(element);
        element.querySelectorAll('*').forEach(analyzeElement);
        
        return result;
    }

    getCSSRulesForClass(className) {
        const rules = [];
        
        for (let sheet of document.styleSheets) {
            try {
                for (let rule of sheet.cssRules || sheet.rules) {
                    if (rule.selectorText && rule.selectorText.includes(`.${className}`)) {
                        rules.push(rule);
                    }
                }
            } catch (e) {
                console.warn('無法存取樣式表:', e);
            }
        }
        
        return rules;
    }

    extractVarProperties(value, className, property, result, processedVars) {
        const varRegex = /var\(\s*(--[^,\)]+)(?:\s*,\s*([^)]+))?\s*\)/g;
        let match;
        
        while ((match = varRegex.exec(value)) !== null) {
            const varName = match[1].trim();
            const fallback = match[2] ? match[2].trim() : 'none';
            
            if (varName.startsWith('--mat')) {
                const key = `${className}-${property}-${varName}`;
                if (!processedVars.has(key)) {
                    processedVars.add(key);
                    
                    if (!result[className]) {
                        result[className] = [];
                    }
                    
                    result[className].push({
                        property,
                        varName,
                        fallback
                    });
                }
            }
        }
    }

    generateTooltipContent(analysis) {
        let html = '<div class="mat-analyzer-content">';
        html += '<h3>Material Design CSS Variables</h3>';
        
        const columns = [];
        const entries = Object.entries(analysis);
        const itemsPerColumn = Math.ceil(entries.length / 3);
        
        for (let i = 0; i < entries.length; i += itemsPerColumn) {
            columns.push(entries.slice(i, i + itemsPerColumn));
        }
        
        html += '<div class="mat-analyzer-columns">';
        
        columns.forEach(column => {
            html += '<div class="mat-analyzer-column">';
            
            column.forEach(([className, properties]) => {
                html += `<div class="class-section">`;
                html += `<h4>${className}</h4>`;
                html += '<div class="properties-list">';
                
                properties.forEach(({ property, varName, fallback }) => {
                    html += '<div class="property-item">';
                    html += `<span class="property-name">${property}:</span>`;
                    html += `<span class="var-name">${varName}</span>`;
                    if (fallback !== 'none') {
                        html += `<span class="fallback"> (${fallback})</span>`;
                    }
                    html += '</div>';
                });
                
                html += '</div>';
                html += '</div>';
            });
            
            html += '</div>';
        });
        
        html += '</div>';
        html += '</div>';
        
        return html;
    }

    positionTooltip(event) {
        const tooltipRect = this.tooltip.getBoundingClientRect();
        const viewportWidth = window.innerWidth;
        const viewportHeight = window.innerHeight;
        
        let left = event.clientX + 10;
        let top = event.clientY + 10;
        
        if (left + tooltipRect.width > viewportWidth) {
            left = event.clientX - tooltipRect.width - 10;
        }
        
        if (top + tooltipRect.height > viewportHeight) {
            top = event.clientY - tooltipRect.height - 10;
        }
        
        if (left < 0) left = 10;
        if (top < 0) top = 10;
        
        this.tooltip.style.left = `${left}px`;
        this.tooltip.style.top = `${top}px`;
    }
}

if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', () => {
        new MaterialAnalyzer();
    });
} else {
    new MaterialAnalyzer();
}