import { useState, useRef, useEffect } from 'react';
import { createPortal } from 'react-dom';
import { ChevronDown } from 'lucide-react';

const CustomSelect = ({ value, onChange, options = [], placeholder, className, error, icon: Icon, compact = false, disabled = false }) => {
    const [isOpen, setIsOpen] = useState(false);
    const [coords, setCoords] = useState({ top: 0, left: 0, width: 0 });
    const dropdownRef = useRef(null);

    const selectedOption = options.find(opt => opt.value === value);

    const updateCoords = () => {
        if (dropdownRef.current) {
            const rect = dropdownRef.current.getBoundingClientRect();
            const spaceBelow = window.innerHeight - rect.bottom;
            const spaceAbove = rect.top;
            const threshold = 280; // Approximate max-height of dropdown

            if (spaceBelow < threshold && spaceAbove > spaceBelow) {
                setCoords({
                    top: rect.top,
                    left: rect.left,
                    width: rect.width,
                    placement: 'top'
                });
            } else {
                setCoords({
                    top: rect.bottom,
                    left: rect.left,
                    width: rect.width,
                    placement: 'bottom'
                });
            }
        }
    };

    useEffect(() => {
        const handleClickOutside = (event) => {
            if (dropdownRef.current && !dropdownRef.current.contains(event.target) && !event.target.closest('.custom-select-portal')) {
                setIsOpen(false);
            }
        };

        if (isOpen) {
            updateCoords();
            document.addEventListener('mousedown', handleClickOutside);
            window.addEventListener('resize', updateCoords);
            window.addEventListener('scroll', updateCoords, true);
        }

        return () => {
            document.removeEventListener('mousedown', handleClickOutside);
            window.removeEventListener('resize', updateCoords);
            window.removeEventListener('scroll', updateCoords, true);
        };
    }, [isOpen]);

    const dropdownMenu = (
        <div
            className={`custom-select-portal fixed z-[9999] bg-[var(--bg-panel)] border border-[var(--border-main)] rounded-xl shadow-2xl overflow-hidden backdrop-blur-xl animate-in fade-in transition-all duration-200 ring-1 ring-black/5 
                ${coords.placement === 'top' ? 'slide-in-from-bottom-2 origin-bottom' : 'slide-in-from-top-2 origin-top'}`}
            style={{
                top: coords.placement === 'top' ? 'auto' : coords.top + 8,
                bottom: coords.placement === 'top' ? window.innerHeight - coords.top + 8 : 'auto',
                left: coords.left,
                width: coords.width,
                fontFamily: 'var(--font-sans)'
            }}
        >
            <div className="max-h-64 overflow-y-auto scrollbar-thin scrollbar-thumb-[var(--scrollbar-thumb)] py-1">
                {options.length === 0 ? (
                    <div className="px-4 py-3 text-sm text-[var(--text-muted)] text-center italic">No options available</div>
                ) : (
                    options.map((option) => (
                        <button
                            key={option.value}
                            type="button"
                            onClick={() => {
                                onChange(option.value);
                                setIsOpen(false);
                            }}
                            className={`w-full px-4 py-2.5 text-left text-sm font-medium transition-all flex items-center justify-between relative group/item
                    ${value === option.value
                                    ? 'bg-blue-600/10 text-blue-500'
                                    : 'text-[var(--text-main)] hover:bg-[var(--bg-item)] hover:text-[var(--text-bright)]'
                                }`}
                        >
                            <div className="flex items-center gap-2 truncate">
                                <span>{option.label}</span>
                            </div>
                            {value === option.value && (
                                <div className="w-1.5 h-1.5 rounded-full bg-blue-500 shadow-[0_0_8px_rgba(37,99,235,0.4)]" />
                            )}
                        </button>
                    ))
                )}
            </div>
        </div>
    );

    return (
        <div className={`relative ${className} flex items-center`} ref={dropdownRef} style={{ fontFamily: 'var(--font-sans)' }}>
            <button
                type="button"
                onClick={() => !disabled && setIsOpen(!isOpen)}
                disabled={disabled}
                className={`w-full h-10 bg-[var(--bg-input)] border ${error ? 'border-red-500' : 'border-[var(--border-main)]'} rounded-lg ${compact ? 'px-3 py-0 text-xs h-9' : 'px-4 py-0 text-sm'} text-left flex items-center justify-between text-[var(--text-bright)] focus:outline-none focus:ring-2 focus:ring-blue-500 transition-all group ${disabled ? 'opacity-50 cursor-not-allowed cursor-default' : 'hover:bg-[var(--bg-item)]'}`}
            >
                <div className="flex items-center gap-2 overflow-hidden leading-none">
                    {Icon && <Icon className={`${compact ? 'w-3.5 h-3.5' : 'w-4 h-4'} flex-shrink-0 ${error ? 'text-red-500' : 'text-[var(--text-muted)]'} group-hover:text-text-bright transition-colors`} />}
                    <span className={`truncate ${!selectedOption ? 'text-[var(--text-muted)]/50' : 'font-medium'}`}>
                        {selectedOption ? selectedOption.label : placeholder}
                    </span>
                </div>
                <ChevronDown className={`${compact ? 'w-3 h-3' : 'w-4 h-4'} text-[var(--text-muted)] transition-transform duration-300 flex-shrink-0 ${isOpen ? 'rotate-180' : ''}`} />
            </button>
            {isOpen && createPortal(dropdownMenu, document.body)}
        </div>
    );
};

export default CustomSelect;
