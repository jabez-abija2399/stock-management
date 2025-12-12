import React from "react";
import { Download, Filter } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

interface ReportControlsProps {
  startDate: string;
  endDate: string;
  onStartDateChange: (value: string) => void;
  onEndDateChange: (value: string) => void;
}

const ReportControls = ({
  startDate,
  endDate,
  onStartDateChange,
  onEndDateChange,
}: ReportControlsProps) => {
  return (
    <Card>
      <CardHeader>
        <CardTitle>Report Controls</CardTitle>
      </CardHeader>
      <CardContent>
        <div className="flex flex-col md:flex-row gap-4 items-end">
          <div className="grid w-full max-w-sm items-center gap-1.5">
            <Label htmlFor="start-date">Start Date</Label>
            <Input
              type="date"
              id="start-date"
              value={startDate}
              onChange={(e) => onStartDateChange(e.target.value)}
            />
          </div>
          <div className="grid w-full max-w-sm items-center gap-1.5">
            <Label htmlFor="end-date">End Date</Label>
            <Input
              type="date"
              id="end-date"
              value={endDate}
              onChange={(e) => onEndDateChange(e.target.value)}
            />
          </div>
          <Button className="bg-blue-600 hover:bg-blue-700 text-white">
            <Filter className="mr-2 h-4 w-4" /> Apply Filter
          </Button>
          <div className="flex gap-2 ml-auto">
            <Button variant="outline">
              <Download className="mr-2 h-4 w-4" /> Download PDF
            </Button>
            <Button variant="outline">
              <Download className="mr-2 h-4 w-4" /> Download CSV
            </Button>
          </div>
        </div>
      </CardContent>
    </Card>
  );
};

export default ReportControls;