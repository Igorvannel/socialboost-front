// components/CustomSelect.tsx
"use client";

import { useState, useRef, useEffect } from "react";
import { ChevronDown, Check } from "lucide-react";
import { cn } from "@/lib/utils";

interface Option {
    value: string;
    label: string;
    description?: string;
    icon?: React.ReactNode;
    price?: number;
}

interface CustomSelectProps {
    value: string;
    onValueChange: (value: string) => void;
    options: Option[];
    placeholder?: string;
    disabled?: boolean;
    className?: string;
}

export function CustomSelect({
                                 value,
                                 onValueChange,
                                 options,
                                 placeholder = "Sélectionnez...",
                                 disabled = false,
                                 className,
                             }: CustomSelectProps) {
    const [isOpen, setIsOpen] = useState(false);
    const [searchTerm, setSearchTerm] = useState("");
    const containerRef = useRef<HTMLDivElement>(null);

    const selectedOption = options.find((opt) => opt.value === value);

    const filteredOptions = options.filter((opt) =>
        opt.label.toLowerCase().includes(searchTerm.toLowerCase())
    );

    useEffect(() => {
        const handleClickOutside = (event: MouseEvent) => {
            if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
                setIsOpen(false);
            }
        };
        document.addEventListener("mousedown", handleClickOutside);
        return () => document.removeEventListener("mousedown", handleClickOutside);
    }, []);

    return (
        <div ref={containerRef} className={cn("relative", className)}>
            {/* Trigger */}
            <button
                onClick={() => !disabled && setIsOpen(!isOpen)}
                disabled={disabled}
                className={`
                    w-full rounded-lg border-2 px-4 py-2.5 text-sm font-medium transition-all
                    bg-white text-brand-navy text-left
                    ${value ? "border-brand-blue" : "border-gray-200"}
                    hover:border-brand-blue
                    focus:outline-none focus:ring-2 focus:ring-brand-blue/20
                    disabled:opacity-50 disabled:cursor-not-allowed
                    flex items-center justify-between
                `}
            >
                <span className="truncate">
                    {selectedOption ? (
                        <span className="flex items-center gap-2">
                            {selectedOption.icon}
                            {selectedOption.label}
                            {selectedOption.price && (
                                <span className="text-xs text-brand-blue ml-2">
                                    {selectedOption.price} FCFA
                                </span>
                            )}
                        </span>
                    ) : (
                        <span className="text-brand-gray">{placeholder}</span>
                    )}
                </span>
                <ChevronDown className={cn(
                    "h-4 w-4 transition-transform",
                    isOpen && "rotate-180"
                )} />
            </button>

            {/* Dropdown */}
            {isOpen && (
                <div className="absolute z-50 w-full mt-2 rounded-lg border-2 border-gray-200 bg-white shadow-xl overflow-hidden">
                    {/* Search */}
                    <div className="p-2 border-b border-gray-100">
                        <input
                            type="text"
                            placeholder="Rechercher..."
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                            className="w-full rounded-md border border-gray-200 px-3 py-1.5 text-sm focus:border-brand-blue focus:outline-none"
                            onClick={(e) => e.stopPropagation()}
                        />
                    </div>

                    {/* Options */}
                    <div className="max-h-60 overflow-y-auto">
                        {filteredOptions.length === 0 ? (
                            <div className="px-4 py-3 text-sm text-brand-gray text-center">
                                Aucun résultat
                            </div>
                        ) : (
                            filteredOptions.map((option) => (
                                <button
                                    key={option.value}
                                    onClick={() => {
                                        onValueChange(option.value);
                                        setIsOpen(false);
                                        setSearchTerm("");
                                    }}
                                    className={`
                                        w-full px-4 py-2.5 text-left transition-colors
                                        hover:bg-brand-blue/10
                                        flex items-center justify-between
                                        ${value === option.value ? "bg-brand-blue/5" : ""}
                                    `}
                                >
                                    <div className="flex flex-col">
                                        <span className="flex items-center gap-2 text-sm font-medium text-brand-navy">
                                            {option.icon}
                                            {option.label}
                                            {option.price && (
                                                <span className="text-xs text-brand-blue ml-2">
                                                    {option.price} FCFA
                                                </span>
                                            )}
                                        </span>
                                        {option.description && (
                                            <span className="text-xs text-brand-gray">
                                                {option.description}
                                            </span>
                                        )}
                                    </div>
                                    {value === option.value && (
                                        <Check className="h-4 w-4 text-brand-blue" />
                                    )}
                                </button>
                            ))
                        )}
                    </div>
                </div>
            )}
        </div>
    );
}