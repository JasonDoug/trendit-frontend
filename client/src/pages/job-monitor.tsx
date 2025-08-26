import { useState } from "react";
import Header from "@/components/layout/header";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import JobList from "@/components/jobs/job-list";
import { Link } from "wouter";

export default function JobMonitor() {
  const [statusFilter, setStatusFilter] = useState("all");
  const [searchQuery, setSearchQuery] = useState("");
  const [autoRefresh, setAutoRefresh] = useState(true);

  return (
    <div>
      <Header 
        title="Job Monitor" 
        subtitle="Monitor and manage your background data collection jobs"
      />
      
      <main className="p-6 max-w-6xl mx-auto">
        {/* Filter Bar */}
        <Card className="mb-6">
          <CardContent className="p-6">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div className="flex items-center space-x-4">
                <Select value={statusFilter} onValueChange={setStatusFilter}>
                  <SelectTrigger className="w-40" data-testid="select-status-filter">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Status</SelectItem>
                    <SelectItem value="pending">Pending</SelectItem>
                    <SelectItem value="running">Running</SelectItem>
                    <SelectItem value="completed">Completed</SelectItem>
                    <SelectItem value="failed">Failed</SelectItem>
                    <SelectItem value="cancelled">Cancelled</SelectItem>
                  </SelectContent>
                </Select>
                
                <Input
                  placeholder="Search jobs..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-64"
                  data-testid="input-search-jobs"
                />
              </div>
              
              <div className="flex items-center space-x-3">
                <div className="flex items-center space-x-2">
                  <Checkbox
                    id="auto-refresh"
                    checked={autoRefresh}
                    onCheckedChange={setAutoRefresh}
                    data-testid="checkbox-auto-refresh"
                  />
                  <label htmlFor="auto-refresh" className="text-sm text-gray-700">
                    Auto-refresh
                  </label>
                </div>
                <Link href="/collection-jobs">
                  <Button data-testid="button-new-job">
                    <i className="fas fa-plus mr-2"></i>New Job
                  </Button>
                </Link>
              </div>
            </div>
          </CardContent>
        </Card>

        <JobList />
      </main>
    </div>
  );
}
