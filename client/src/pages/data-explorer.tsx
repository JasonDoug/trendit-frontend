import { useState } from "react";
import Header from "@/components/layout/header";
import DataFilters from "@/components/data/data-filters";
import DataTable from "@/components/data/data-table";

export default function DataExplorer() {
  const [filters, setFilters] = useState({});

  return (
    <div>
      <Header 
        title="Data Explorer" 
        subtitle="Browse and analyze your collected Reddit data"
      />
      
      <main className="p-6 max-w-7xl mx-auto">
        <div className="grid grid-cols-12 gap-6">
          {/* Filters Panel */}
          <div className="col-span-12 lg:col-span-3">
            <DataFilters onFiltersChange={setFilters} />
          </div>
          
          {/* Results Panel */}
          <div className="col-span-12 lg:col-span-9">
            <DataTable filters={filters} />
          </div>
        </div>
      </main>
    </div>
  );
}
