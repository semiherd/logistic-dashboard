import { useDebounce } from '../hooks/useDebounce';
import { useState, useEffect} from 'react';

export function OrderSearch() {
  const [searchTerm, setSearchTerm] = useState('');
  const debouncedSearch = useDebounce(searchTerm, 300);

  useEffect(() => {
    // Perform filtering/search on debouncedSearch
    console.log('Searching for:', debouncedSearch);
  }, [debouncedSearch]);

  return (
    <input 
      type="text" 
      onChange={(e) => setSearchTerm(e.target.value)}
      placeholder="Search orders..."
    />
  );
}