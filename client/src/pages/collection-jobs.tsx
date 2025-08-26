import { useState } from "react";
import Header from "@/components/layout/header";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import JobForm from "@/components/jobs/job-form";

export default function CollectionJobs() {
  const [showForm, setShowForm] = useState(false);

  return (
    <div>
      <Header 
        title="Collection Jobs" 
        subtitle="Set up background data collection with persistent storage"
      />
      
      <main className="p-6 max-w-4xl mx-auto">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between">
            <CardTitle>Create New Collection Job</CardTitle>
            <Button
              onClick={() => setShowForm(!showForm)}
              data-testid="button-toggle-form"
            >
              <i className="fas fa-plus mr-2"></i>
              New Collection
            </Button>
          </CardHeader>
          
          {showForm && (
            <CardContent>
              <JobForm onSuccess={() => setShowForm(false)} />
            </CardContent>
          )}
        </Card>
      </main>
    </div>
  );
}
