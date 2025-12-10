'use client';
import { useRef, useEffect, useState } from 'react';
import { FiSearch } from 'react-icons/fi';
import { Input } from './ui/input';

interface SearchInputProps {
    placeholder: string;
    className?: string;
    onChange: (value: string) => void;
    value: string;
    autofocus?: boolean;
}

const SearchInput = (
    { placeholder, className, onChange, value, autofocus}: SearchInputProps) => {

        const [search, setSearch] = useState(value);
        const inputRef = useRef<HTMLInputElement>(null);

        useEffect(() => {
            if (autofocus) {
                inputRef.current?.focus();
            }
        }, [autofocus]);

        useEffect(() => {
            setSearch(value);
        }, [value]);

        const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
            const val = e.target.value;
            setSearch(val);
            onChange?.(val);
        };

       
        
        
    return (
        <div className={`relative ${className}`}>
            <FiSearch className="w-5 h-5 absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
            <Input
                type="text"
                placeholder={placeholder}
                value={search}
                autoFocus={autofocus}
                onChange={handleChange}
                className="w-full pl-10 pr-4 py-2 rounded-lg border border-input 
                focus:ring-2 focus:ring-ring
                 transition-all duration-200  bg-card placeholder:text-muted-foreground"
            />
        </div>
    );
};

export default SearchInput;