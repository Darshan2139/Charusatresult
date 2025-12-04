import { useState, useCallback } from "react";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { AlertCircle } from "lucide-react";
import {
  INSTITUTES,
  INSTITUTE_DEGREE_MAPPING,
  SEMESTERS,
} from "@/lib/institutes";
import { cn } from "@/lib/utils";

export interface ScraperFormData {
  institute: string;
  degree: string;
  semester: number;
  exam: string;
  studentIdStart: string;
  studentIdEnd: string;
  includeDiploma: boolean;
  diplomaIdStart?: string;
  diplomaIdEnd?: string;
}

interface FormErrors {
  [key: string]: string;
}

interface ScraperFormProps {
  onSubmit: (data: ScraperFormData) => void;
  isLoading?: boolean;
}

export function ScraperForm({ onSubmit, isLoading = false }: ScraperFormProps) {
  const [formData, setFormData] = useState<ScraperFormData>({
    institute: "",
    degree: "",
    semester: 1,
    exam: "",
    studentIdStart: "",
    studentIdEnd: "",
    includeDiploma: false,
    diplomaIdStart: "",
    diplomaIdEnd: "",
  });

  const [errors, setErrors] = useState<FormErrors>({});
  const [touched, setTouched] = useState<{ [key: string]: boolean }>({});

  // Diploma should be enabled for semester 3-8, disabled for 1-2
  const isDiplomaEnabled = formData.semester >= 3;
  const effectiveIncludeDiploma = isDiplomaEnabled && formData.includeDiploma;

  const extractNumericPart = (id: string): number | null => {
    const match = id.match(/(\d+)$/);
    return match ? parseInt(match[1], 10) : null;
  };

  const validateForm = useCallback((): boolean => {
    const newErrors: FormErrors = {};

    if (!formData.institute) newErrors.institute = "Institute is required";
    if (!formData.degree) newErrors.degree = "Degree is required";
    if (!formData.exam) newErrors.exam = "Exam is required";
    if (!formData.studentIdStart)
      newErrors.studentIdStart = "Student ID Start is required";
    if (!formData.studentIdEnd)
      newErrors.studentIdEnd = "Student ID End is required";

    if (formData.studentIdStart && formData.studentIdEnd) {
      const startNum = extractNumericPart(formData.studentIdStart);
      const endNum = extractNumericPart(formData.studentIdEnd);

      if (startNum === null || endNum === null) {
        newErrors.studentIdStart = "Invalid ID format (e.g., 23CE001)";
      } else if (startNum > endNum) {
        newErrors.studentIdEnd = "Student ID End must be >= Student ID Start";
      }
    }

    if (effectiveIncludeDiploma) {
      if (!formData.diplomaIdStart)
        newErrors.diplomaIdStart = "Diploma ID Start is required";
      if (!formData.diplomaIdEnd)
        newErrors.diplomaIdEnd = "Diploma ID End is required";

      if (formData.diplomaIdStart && formData.diplomaIdEnd) {
        const startNum = extractNumericPart(formData.diplomaIdStart);
        const endNum = extractNumericPart(formData.diplomaIdEnd);

        if (startNum === null || endNum === null) {
          newErrors.diplomaIdStart = "Invalid ID format (e.g., D24CE001)";
        } else if (startNum > endNum) {
          newErrors.diplomaIdEnd =
            "Diploma ID End must be >= Diploma ID Start";
        }
      }
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  }, [formData, effectiveIncludeDiploma]);

  const handleFieldChange = (field: keyof ScraperFormData, value: unknown) => {
    setFormData((prev) => ({
      ...prev,
      [field]: value,
    }));

    if (touched[field]) {
      setErrors((prev) => ({
        ...prev,
        [field]: "",
      }));
    }
  };

  const handleFieldBlur = (field: keyof ScraperFormData) => {
    setTouched((prev) => ({
      ...prev,
      [field]: true,
    }));
  };

  const handleSemesterChange = (value: string) => {
    const semester = parseInt(value, 10);
    handleFieldChange("semester", semester);

    if (semester <= 2) {
      handleFieldChange("includeDiploma", false);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    if (validateForm()) {
      onSubmit({
        ...formData,
        includeDiploma: effectiveIncludeDiploma,
      });
    }
  };

  const handleReset = () => {
    setFormData({
      institute: "",
      degree: "",
      semester: 1,
      exam: "",
      studentIdStart: "",
      studentIdEnd: "",
      includeDiploma: false,
      diplomaIdStart: "",
      diplomaIdEnd: "",
    });
    setErrors({});
    setTouched({});
  };

  const availableDegrees = formData.institute
    ? INSTITUTE_DEGREE_MAPPING[formData.institute] || []
    : [];

  if (formData.degree && !availableDegrees.includes(formData.degree)) {
    handleFieldChange("degree", "");
  }

  const renderField = (
    label: string,
    fieldKey: string,
    input: React.ReactNode,
    required = true,
    hint?: string
  ) => {
    const hasError = touched[fieldKey] && errors[fieldKey];

    return (
      <div className="space-y-2">
        <Label htmlFor={fieldKey} className="text-sm font-medium">
          {label}
          {required && <span className="text-red-500 ml-1">*</span>}
        </Label>
        {input}
        {hint && (
          <p className="text-xs text-muted-foreground mt-1">{hint}</p>
        )}
        {hasError && (
          <p className="text-xs text-red-500 flex items-center gap-1 mt-1">
            <AlertCircle size={14} />
            {errors[fieldKey]}
          </p>
        )}
      </div>
    );
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      {/* Basic Information */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {renderField(
          "Institute",
          "institute",
          <Select
            value={formData.institute}
            onValueChange={(value) => handleFieldChange("institute", value)}
          >
            <SelectTrigger
              id="institute"
              className={cn(
                touched["institute"] && errors.institute && "border-red-500"
              )}
            >
              <SelectValue placeholder="Select Institute" />
            </SelectTrigger>
            <SelectContent>
              {INSTITUTES.map((inst) => (
                <SelectItem key={inst} value={inst}>
                  {inst}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        )}

        {renderField(
          "Degree",
          "degree",
          <Select
            value={formData.degree}
            onValueChange={(value) => handleFieldChange("degree", value)}
            disabled={!formData.institute}
          >
            <SelectTrigger
              id="degree"
              className={cn(
                touched["degree"] && errors.degree && "border-red-500",
                !formData.institute && "opacity-50 cursor-not-allowed"
              )}
            >
              <SelectValue placeholder="Select Degree" />
            </SelectTrigger>
            <SelectContent>
              {availableDegrees.map((deg) => (
                <SelectItem key={deg} value={deg}>
                  {deg}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        )}

        {renderField(
          "Semester",
          "semester",
          <Select
            value={formData.semester.toString()}
            onValueChange={handleSemesterChange}
          >
            <SelectTrigger
              id="semester"
              className={cn(
                touched["semester"] && errors.semester && "border-red-500"
              )}
            >
              <SelectValue placeholder="Select Semester" />
            </SelectTrigger>
            <SelectContent>
              {SEMESTERS.map((sem) => (
                <SelectItem key={sem} value={sem.toString()}>
                  Semester {sem}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        )}

        {renderField(
          "Exam",
          "exam",
          <Input
            id="exam"
            placeholder="e.g., October 2025"
            value={formData.exam}
            onChange={(e) => handleFieldChange("exam", e.target.value)}
            onBlur={() => handleFieldBlur("exam")}
            className={cn(touched["exam"] && errors.exam && "border-red-500")}
          />
        )}
      </div>

      {/* Regular Student IDs */}
      <div className="bg-slate-50 dark:bg-slate-900 p-4 rounded-lg space-y-4">
        <h3 className="font-semibold text-sm">Regular Student IDs</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {renderField(
            "Student ID Start",
            "studentIdStart",
            <Input
              id="studentIdStart"
              placeholder="23CE001"
              value={formData.studentIdStart}
              onChange={(e) =>
                handleFieldChange("studentIdStart", e.target.value)
              }
              onBlur={() => handleFieldBlur("studentIdStart")}
              className={cn(
                touched["studentIdStart"] &&
                  errors.studentIdStart &&
                  "border-red-500"
              )}
            />,
            true,
            "Format: YY[PREFIX]XXX (e.g., 23CE001)"
          )}

          {renderField(
            "Student ID End",
            "studentIdEnd",
            <Input
              id="studentIdEnd"
              placeholder="23CE157"
              value={formData.studentIdEnd}
              onChange={(e) =>
                handleFieldChange("studentIdEnd", e.target.value)
              }
              onBlur={() => handleFieldBlur("studentIdEnd")}
              className={cn(
                touched["studentIdEnd"] &&
                  errors.studentIdEnd &&
                  "border-red-500"
              )}
            />,
            true,
            "Must be >= Student ID Start"
          )}
        </div>
      </div>

      {/* Diploma Toggle and IDs */}
      <div className="space-y-4">
        <div className="flex items-center justify-between bg-blue-50 dark:bg-blue-900/20 p-4 rounded-lg">
          <div className="space-y-1">
            <Label htmlFor="diploma-toggle" className="text-sm font-medium">
              Include Diploma Students?
            </Label>
            <p className="text-xs text-muted-foreground">
              {isDiplomaEnabled
                ? "Available for Semester 3-8"
                : "Only available from Semester 3 onwards"}
            </p>
          </div>
          <Switch
            id="diploma-toggle"
            checked={formData.includeDiploma}
            onCheckedChange={(checked) =>
              handleFieldChange("includeDiploma", checked)
            }
            disabled={!isDiplomaEnabled}
            className={cn(!isDiplomaEnabled && "opacity-50 cursor-not-allowed")}
          />
        </div>

        {formData.includeDiploma && isDiplomaEnabled && (
          <div className="bg-slate-50 dark:bg-slate-900 p-4 rounded-lg space-y-4 animate-in fade-in duration-300">
            <h3 className="font-semibold text-sm">Diploma Student IDs</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {renderField(
                "Diploma ID Start",
                "diplomaIdStart",
                <Input
                  id="diplomaIdStart"
                  placeholder="D24CE001"
                  value={formData.diplomaIdStart}
                  onChange={(e) =>
                    handleFieldChange("diplomaIdStart", e.target.value)
                  }
                  onBlur={() => handleFieldBlur("diplomaIdStart")}
                  className={cn(
                    touched["diplomaIdStart"] &&
                      errors.diplomaIdStart &&
                      "border-red-500"
                  )}
                />,
                true,
                "Format: D[YY][PREFIX]XXX (e.g., D24CE001)"
              )}

              {renderField(
                "Diploma ID End",
                "diplomaIdEnd",
                <Input
                  id="diplomaIdEnd"
                  placeholder="D24CE180"
                  value={formData.diplomaIdEnd}
                  onChange={(e) =>
                    handleFieldChange("diplomaIdEnd", e.target.value)
                  }
                  onBlur={() => handleFieldBlur("diplomaIdEnd")}
                  className={cn(
                    touched["diplomaIdEnd"] &&
                      errors.diplomaIdEnd &&
                      "border-red-500"
                  )}
                />,
                true,
                "Must be >= Diploma ID Start"
              )}
            </div>
          </div>
        )}
      </div>

      {/* Action Buttons */}
      <div className="flex gap-3 pt-4">
        <Button
          type="submit"
          size="lg"
          disabled={isLoading}
          className="flex-1"
        >
          {isLoading ? (
            <>
              <div className="animate-spin inline-block mr-2 h-4 w-4 border-2 border-current border-t-transparent rounded-full" />
              Scraping...
            </>
          ) : (
            "Start Scraping"
          )}
        </Button>
        <Button
          type="button"
          variant="outline"
          size="lg"
          onClick={handleReset}
          disabled={isLoading}
        >
          Reset Form
        </Button>
      </div>
    </form>
  );
}
