"use client";

import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Code2, Heart, XCircle } from "lucide-react";

interface SkillsSectionProps {
  technicalSkills: string[];
  softSkills: string[];
  missingSkills: string[];
}

export function SkillsSection({
  technicalSkills,
  softSkills,
  missingSkills,
}: SkillsSectionProps) {
  return (
    <div className="grid gap-4 md:grid-cols-2">
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-base">
            <Code2 className="size-4 text-blue-500" />
            Technical Skills
          </CardTitle>
        </CardHeader>
        <CardContent>
          {technicalSkills.length > 0 ? (
            <div className="flex flex-wrap gap-1.5">
              {technicalSkills.map((skill, i) => (
                <Badge key={i} variant="secondary">
                  {skill}
                </Badge>
              ))}
            </div>
          ) : (
            <p className="text-sm text-muted-foreground">
              No technical skills identified
            </p>
          )}
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-base">
            <Heart className="size-4 text-pink-500" />
            Soft Skills
          </CardTitle>
        </CardHeader>
        <CardContent>
          {softSkills.length > 0 ? (
            <div className="flex flex-wrap gap-1.5">
              {softSkills.map((skill, i) => (
                <Badge key={i} variant="secondary">
                  {skill}
                </Badge>
              ))}
            </div>
          ) : (
            <p className="text-sm text-muted-foreground">
              No soft skills identified
            </p>
          )}
        </CardContent>
      </Card>

      {missingSkills.length > 0 && (
        <Card className="md:col-span-2">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-base">
              <XCircle className="size-4 text-orange-500" />
              Missing / Recommended Skills
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex flex-wrap gap-1.5">
              {missingSkills.map((skill, i) => (
                <Badge key={i} variant="outline" className="border-orange-200 text-orange-700">
                  {skill}
                </Badge>
              ))}
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
