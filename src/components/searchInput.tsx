import { useRef, useEffect, useState } from 'react';
import { FiSearch } from 'react-icons/fi';
import { ScanBarcode } from 'lucide-react'; // Import camera icon
import { Input } from './ui/input';
import BarcodeScanner from './BarcodeScanner';
import { Button } from './ui/button';

interface SearchInputProps {
    placeholder: string;
    className?: string;
    onChange: (value: string) => void;
    value: string;
    autofocus?: boolean;
}

const SearchInput = (
    { placeholder, className, onChange, value, autofocus }: SearchInputProps) => {

    const [search, setSearch] = useState(value);
    const [showScanner, setShowScanner] = useState(false);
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

    const handleScan = (code: string) => {
        setSearch(code);
        onChange?.(code);
    };

    return (
        <div className={`relative ${className}`}>
            <FiSearch className="w-5 h-5 absolute left-5 top-1/2 -translate-y-1/2 text-muted-foreground " />
            <Input
                ref={inputRef}
                type="text"
                placeholder={placeholder}
                value={search}
                autoFocus={autofocus}
                onChange={handleChange}
                className="w-full pl-10 pr-12 py-2 rounded-lg border border-input 
                focus:ring-2 focus:ring-ring
                 transition-all duration-200  bg-card placeholder:text-muted-foreground"
            />
            {/* Scanner Button */}
            <Button
                type="button"
                variant="ghost"
                size="icon"
                className="absolute right-4 top-1/2 -translate-y-1/2 h-8 w-8 hover:bg-transparent"
                onClick={() => setShowScanner(true)}
            >
                <ScanBarcode className="w-5 h-5 text-muted-foreground hover:text-primary transition-colors" />
            </Button>

            <BarcodeScanner
                open={showScanner}
                onOpenChange={setShowScanner}
                onScan={handleScan}
            />
        </div>
    );
};

export default SearchInput;