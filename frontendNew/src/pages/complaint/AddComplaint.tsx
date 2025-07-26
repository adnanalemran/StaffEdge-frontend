import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { useForm, Controller } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { toast } from "react-hot-toast";
import http from "../../utils/http";
import PageMeta from "../../components/common/PageMeta";
import PageBreadcrumb from "../../components/common/PageBreadCrumb";
import ComponentCard from "../../components/common/ComponentCard";
import Select from "../../components/common/Select";
import FileUpload from "../../components/common/FileUpload";
import TextArea from "../../components/form/input/TextArea";
import Input from "../../components/form/input/InputField";
import Button from "../../components/ui/button/Button";

// Schema
const complaintSchema = z.object({
  title: z.string().min(1, "Title is required").max(255, "Title is too long"),
  description: z.string().min(1, "Description is required"),
  location: z.string().max(255, "Location is too long").optional(),
  category: z.string().min(1, "Category is required").max(255, "Category is too long"),
  priority: z.enum(["low", "medium", "high", "urgent"], {
    message: "Priority is required",
  }),
  comment: z.string().optional(),
});

type ComplaintFormData = z.infer<typeof complaintSchema>;

const CATEGORY_OPTIONS = [
  { value: "infrastructure", label: "Infrastructure" },
  { value: "sanitation", label: "Sanitation" },
  { value: "security", label: "Security" },
  { value: "noise", label: "Noise" },
  { value: "other", label: "Other" },
];

const PRIORITY_OPTIONS = [
  { value: "low", label: "Low" },
  { value: "medium", label: "Medium" },
  { value: "high", label: "High" },
  { value: "urgent", label: "Urgent" },
];

const AddComplaint: React.FC = () => {
  const navigate = useNavigate();
  const [image, setImage] = useState<File | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const {
    register,
    control,
    handleSubmit,
    formState: { errors, isValid, isDirty, touchedFields },
    reset,
    watch,
    trigger,
    getValues,
  } = useForm<ComplaintFormData>({
    resolver: zodResolver(complaintSchema),
    mode: "onChange",
    reValidateMode: "onChange"
  });

  // Watch all form fields
  const formValues = watch();

  const onSubmit = async (data: ComplaintFormData) => {
    console.log("Form submitted with data:", data);
    try {
      setIsSubmitting(true);

      const formData = new FormData();

      // Log each field being added to FormData
      Object.entries(data).forEach(([key, value]) => {
        if (value !== undefined && value !== null) {
          console.log(`Adding to FormData: ${key} = ${value}`);
          formData.append(key, value.toString());
        }
      });

      if (image) {
        console.log("Adding image to FormData");
        formData.append("image", image);
      }

      console.log("Sending request to /complaints");
      const response = await http.post("/complaints", formData, {
        headers: {
          "Content-Type": "multipart/form-data",
        },
      });

      console.log("Response received:", response.data);

      if (response.data.status === "success") {
        toast.success("Complaint submitted successfully");
        reset();
        setImage(null);
        navigate("/complaints");
      }
    } catch (error: any) {
      console.error("Submission error:", error);
      if (error.response?.data?.errors) {
        Object.values(error.response.data.errors).forEach((messages: any) => {
          messages.forEach((message: string) => toast.error(message));
        });
      } else {
        toast.error(error.response?.data?.message || "Failed to submit complaint");
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleImageChange = (file: File | null) => {
    if (file) {
      if (file.size > 2 * 1024 * 1024) {
        toast.error("Image size should be less than 2MB");
        return;
      }
      setImage(file);
    }
  };

  const handleFormSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    console.log("Form submit event triggered");
    
    // Get all current form values
    const currentValues = getValues();
    console.log("Current form values:", currentValues);
    
    // Check each required field
    const requiredFields = {
      title: currentValues.title,
      description: currentValues.description,
      category: currentValues.category,
      priority: currentValues.priority
    };
    
    console.log("Required fields status:", requiredFields);
    console.log("Form touched fields:", touchedFields);
    console.log("Form is dirty:", isDirty);
    
    // Trigger validation
    const isValid = await trigger();
    console.log("Form validation result:", isValid);
    console.log("Current form errors:", errors);
    
    if (isValid) {
      handleSubmit(onSubmit)(e);
    } else {
      // Show specific validation errors
      Object.entries(errors).forEach(([field, error]) => {
        if (error?.message) {
          const value = currentValues[field as keyof ComplaintFormData];
          console.log(`Field ${field} has error:`, {
            message: error.message,
            value: value,
            type: typeof value,
            isEmpty: !value || value.trim() === ""
          });
          toast.error(`${field}: ${error.message}`);
        }
      });
    }
  };

  // Log form values when they change
  useEffect(() => {
    console.log("Form values updated:", formValues);
  }, [formValues]);

  return (
    <div className="mx-auto max-w-4xl">
      <PageMeta title="Add Complaint" description="Nogor Probaho" />
      <PageBreadcrumb pageTitle="Add Complaint" />

      <ComponentCard title="Add New Complaint">
        <form 
          onSubmit={handleFormSubmit}
          className="space-y-8"
          noValidate
        >
          <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
            {/* Title */}
            <div className="md:col-span-2">
              <label htmlFor="title" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1.5">
                Title <span className="text-error-500">*</span>
              </label>
              <Controller
                name="title"
                control={control}
                render={({ field }) => (
                  <Input
                    type="text"
                    error={!!errors.title?.message}
                    hint={errors.title?.message}
                    onChange={(e) => field.onChange(e.target.value)}
                    value={field.value || ""}
                  />
                )}
              />
            </div>

            {/* Description */}
            <div className="md:col-span-2">
              <label htmlFor="description" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1.5">
                Description <span className="text-error-500">*</span>
              </label>
              <Controller
                name="description"
                control={control}
                render={({ field }) => (
                  <TextArea
                    placeholder="Enter description"
                    rows={4}
                    error={!!errors.description?.message}
                    hint={errors.description?.message}
                    onChange={(value) => field.onChange(value)}
                    value={field.value || ""}
                  />
                )}
              />
            </div>

            {/* Location */}
            <div>
              <label htmlFor="location" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1.5">
                Location
              </label>
              <Controller
                name="location"
                control={control}
                render={({ field }) => (
                  <Input
                    type="text"
                    error={!!errors.location?.message}
                    hint={errors.location?.message}
                    onChange={(e) => field.onChange(e.target.value)}
                    value={field.value || ""}
                  />
                )}
              />
            </div>

            {/* Category */}
            <div>
              <Controller
                name="category"
                control={control}
                render={({ field }) => (
                  <Select
                    id="category"
                    label="Category"
                    required
                    options={CATEGORY_OPTIONS}
                    error={errors.category?.message}
                    value={field.value}
                    onChange={(e) => field.onChange(e.target.value)}
                  />
                )}
              />
            </div>

            {/* Priority */}
            <div>
              <Controller
                name="priority"
                control={control}
                render={({ field }) => (
                  <Select
                    id="priority"
                    label="Priority"
                    required
                    options={PRIORITY_OPTIONS}
                    error={errors.priority?.message}
                    value={field.value}
                    onChange={(e) => field.onChange(e.target.value)}
                  />
                )}
              />
            </div>

            {/* Image Upload */}
            <div className="md:col-span-2">
              <FileUpload
                label="Image (Max 2MB)"
                id="image"
                accept="image/*"
                onChange={handleImageChange}
                selectedFile={image}
              />
            </div>

            {/* Comment */}
            <div className="md:col-span-2">
              <label htmlFor="comment" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1.5">
                Comment
              </label>
              <Controller
                name="comment"
                control={control}
                render={({ field }) => (
                  <TextArea
                    placeholder="Enter comment"
                    rows={3}
                    error={!!errors.comment?.message}
                    hint={errors.comment?.message}
                    onChange={(value) => field.onChange(value)}
                    value={field.value || ""}
                  />
                )}
              />
            </div>
          </div>

          {/* Submit Button */}
          <div className="flex justify-end space-x-4">
            <Button
              variant="outline"
              onClick={() => navigate("/complaints")}
            >
              Cancel
            </Button>
            <button
              type="submit"
              className={`inline-flex items-center justify-center gap-2 rounded-lg px-5 py-3.5 text-sm transition ${
                isSubmitting 
                  ? "bg-brand-300 cursor-not-allowed opacity-50" 
                  : "bg-brand-500 text-white shadow-theme-xs hover:bg-brand-600"
              }`}
              disabled={isSubmitting}
            >
              {isSubmitting ? "Submitting..." : "Submit Complaint"}
            </button>
          </div>
        </form>
      </ComponentCard>
    </div>
  );
};

export default AddComplaint;
