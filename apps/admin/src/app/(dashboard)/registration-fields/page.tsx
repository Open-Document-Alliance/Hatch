"use client";

import { useState } from "react";
import { AnimatedAdminPage } from "@/components/animated-admin-page";
import {
  Badge,
  Button,
  Card,
  CardContent,
  Input,
  Label,
  Skeleton,
  Switch,
  Textarea,
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
  Separator,
  toast,
} from "@hatch/ui";
import {
  FileText,
  Plus,
  Edit,
  Trash2,
  ChevronUp,
  ChevronDown,
  X,
  GripVertical,
} from "lucide-react";
import {
  useRegistrationFields,
  useCreateField,
  useUpdateField,
  useDeleteField,
} from "@/hooks/use-registration-fields";
import type { CustomField } from "@hatch/types";

type FieldFormData = {
  label: string;
  description: string;
  field_type: "text" | "multiselect";
  options: string[];
  required: boolean;
};

const emptyForm: FieldFormData = {
  label: "",
  description: "",
  field_type: "text",
  options: [],
  required: false,
};

export default function RegistrationFieldsPage() {
  const { data: fields, isLoading } = useRegistrationFields();
  const createField = useCreateField();
  const updateField = useUpdateField();
  const deleteField = useDeleteField();

  const [showDialog, setShowDialog] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [form, setForm] = useState<FieldFormData>(emptyForm);
  const [optionInput, setOptionInput] = useState("");

  const fieldsList = (fields ?? []) as CustomField[];

  function openCreateDialog() {
    setEditingId(null);
    setForm(emptyForm);
    setOptionInput("");
    setShowDialog(true);
  }

  function openEditDialog(field: CustomField) {
    setEditingId(field.id);
    setForm({
      label: field.label,
      description: field.description ?? "",
      field_type: field.field_type as "text" | "multiselect",
      options: field.options ?? [],
      required: field.required,
    });
    setOptionInput("");
    setShowDialog(true);
  }

  function closeDialog() {
    setShowDialog(false);
    setEditingId(null);
    setForm(emptyForm);
    setOptionInput("");
  }

  function addOption() {
    const trimmed = optionInput.trim();
    if (!trimmed || form.options.includes(trimmed)) return;
    setForm({ ...form, options: [...form.options, trimmed] });
    setOptionInput("");
  }

  function removeOption(option: string) {
    setForm({ ...form, options: form.options.filter((o) => o !== option) });
  }

  function handleOptionKeyDown(e: React.KeyboardEvent<HTMLInputElement>) {
    if (e.key === "Enter") {
      e.preventDefault();
      addOption();
    }
  }

  function handleSave() {
    if (!form.label.trim()) {
      toast.error("Label is required");
      return;
    }
    if (form.field_type === "multiselect" && form.options.length === 0) {
      toast.error("Multi-select fields need at least one option");
      return;
    }

    if (editingId) {
      updateField.mutate(
        {
          id: editingId,
          label: form.label.trim(),
          description: form.description.trim(),
          field_type: form.field_type,
          options: form.field_type === "multiselect" ? form.options : [],
          required: form.required,
        },
        {
          onSuccess: () => {
            toast.success("Field updated successfully");
            closeDialog();
          },
          onError: () => {
            toast.error("Failed to update field");
          },
        }
      );
    } else {
      const maxSort = fieldsList.reduce(
        (max, f) => Math.max(max, f.sort_order),
        -1
      );

      createField.mutate(
        {
          label: form.label.trim(),
          description: form.description.trim(),
          field_type: form.field_type,
          options: form.field_type === "multiselect" ? form.options : [],
          required: form.required,
          sort_order: maxSort + 1,
        },
        {
          onSuccess: () => {
            toast.success("Field created successfully");
            closeDialog();
          },
          onError: () => {
            toast.error("Failed to create field");
          },
        }
      );
    }
  }

  function handleDelete(id: string) {
    deleteField.mutate(id, {
      onSuccess: () => {
        toast.success("Field deleted");
      },
      onError: () => {
        toast.error("Failed to delete field");
      },
    });
  }

  function handleToggleActive(field: CustomField) {
    updateField.mutate(
      { id: field.id, is_active: !field.is_active },
      {
        onSuccess: () => {
          toast.success(
            field.is_active ? "Field deactivated" : "Field activated"
          );
        },
        onError: () => {
          toast.error("Failed to update field");
        },
      }
    );
  }

  function handleMoveUp(index: number) {
    if (index === 0) return;
    const current = fieldsList[index]!;
    const above = fieldsList[index - 1]!;

    // Swap sort orders
    updateField.mutate({ id: current.id, sort_order: above.sort_order });
    updateField.mutate({ id: above.id, sort_order: current.sort_order });
  }

  function handleMoveDown(index: number) {
    if (index === fieldsList.length - 1) return;
    const current = fieldsList[index]!;
    const below = fieldsList[index + 1]!;

    updateField.mutate({ id: current.id, sort_order: below.sort_order });
    updateField.mutate({ id: below.id, sort_order: current.sort_order });
  }

  if (isLoading) {
    return (
      <div className="space-y-6">
        <div className="space-y-2">
          <Skeleton className="h-8 w-48" />
          <Skeleton className="h-4 w-64" />
        </div>
        <div className="space-y-3">
          {Array.from({ length: 4 }).map((_, i) => (
            <Skeleton key={i} className="h-24 w-full rounded-lg" />
          ))}
        </div>
      </div>
    );
  }

  return (
    <AnimatedAdminPage>
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary/10">
            <FileText className="h-5 w-5 text-primary" />
          </div>
          <div>
            <h1 className="text-2xl font-bold tracking-tight text-foreground">
              Registration Fields
            </h1>
            <p className="text-sm text-muted-foreground">
              Manage custom fields shown on the registration form
            </p>
          </div>
        </div>
        <Button onClick={openCreateDialog}>
          <Plus className="mr-2 h-4 w-4" />
          Add Field
        </Button>
      </div>

      {/* Create/Edit Dialog */}
      <Dialog open={showDialog} onOpenChange={setShowDialog}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>
              {editingId ? "Edit Field" : "New Field"}
            </DialogTitle>
            <DialogDescription>
              {editingId
                ? "Update the field configuration."
                : "Add a new custom field to the registration form."}
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div className="space-y-2">
              <Label htmlFor="field-label">Label</Label>
              <Input
                id="field-label"
                placeholder="e.g. Dietary restrictions"
                value={form.label}
                onChange={(e) => setForm({ ...form, label: e.target.value })}
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="field-description">
                Description (optional)
              </Label>
              <Textarea
                id="field-description"
                placeholder="Help text shown below the field"
                value={form.description}
                onChange={(e) =>
                  setForm({ ...form, description: e.target.value })
                }
                rows={2}
              />
            </div>

            <div className="space-y-2">
              <Label>Field Type</Label>
              <Select
                value={form.field_type}
                onValueChange={(value: "text" | "multiselect") =>
                  setForm({
                    ...form,
                    field_type: value,
                    options: value === "text" ? [] : form.options,
                  })
                }
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="text">Text Input</SelectItem>
                  <SelectItem value="multiselect">
                    Multi-select Dropdown
                  </SelectItem>
                </SelectContent>
              </Select>
            </div>

            {form.field_type === "multiselect" && (
              <div className="space-y-2">
                <Label>Options</Label>
                {form.options.length > 0 && (
                  <div className="flex flex-wrap gap-1.5">
                    {form.options.map((option) => (
                      <Badge
                        key={option}
                        variant="secondary"
                        className="gap-1 pr-1"
                      >
                        {option}
                        <button
                          type="button"
                          onClick={() => removeOption(option)}
                          className="ml-0.5 rounded-full p-0.5 hover:bg-muted"
                        >
                          <X className="h-3 w-3" />
                        </button>
                      </Badge>
                    ))}
                  </div>
                )}
                <div className="flex gap-2">
                  <Input
                    placeholder="Type an option and press Enter"
                    value={optionInput}
                    onChange={(e) => setOptionInput(e.target.value)}
                    onKeyDown={handleOptionKeyDown}
                  />
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={addOption}
                    className="shrink-0"
                  >
                    Add
                  </Button>
                </div>
              </div>
            )}

            <Separator />

            <div className="flex items-center justify-between">
              <div className="space-y-0.5">
                <Label>Required</Label>
                <p className="text-xs text-muted-foreground">
                  Participants must fill this field
                </p>
              </div>
              <Switch
                checked={form.required}
                onCheckedChange={(checked) =>
                  setForm({ ...form, required: checked })
                }
              />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={closeDialog}>
              Cancel
            </Button>
            <Button
              onClick={handleSave}
              disabled={createField.isPending || updateField.isPending}
            >
              {createField.isPending || updateField.isPending
                ? "Saving..."
                : editingId
                  ? "Update Field"
                  : "Create Field"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Fields List */}
      {fieldsList.length === 0 ? (
        <Card>
          <div className="px-6 py-12 text-center">
            <FileText className="mx-auto h-10 w-10 text-muted-foreground/50" />
            <p className="mt-3 text-muted-foreground">
              No custom fields yet. Add one to get started.
            </p>
          </div>
        </Card>
      ) : (
        <div className="space-y-3">
          {fieldsList.map((field, index) => (
            <Card
              key={field.id}
              className={!field.is_active ? "opacity-60" : ""}
            >
              <div className="flex items-center gap-4 p-4">
                {/* Reorder buttons */}
                <div className="flex flex-col gap-0.5">
                  <Button
                    variant="ghost"
                    size="icon"
                    className="h-6 w-6"
                    onClick={() => handleMoveUp(index)}
                    disabled={index === 0}
                  >
                    <ChevronUp className="h-4 w-4" />
                  </Button>
                  <Button
                    variant="ghost"
                    size="icon"
                    className="h-6 w-6"
                    onClick={() => handleMoveDown(index)}
                    disabled={index === fieldsList.length - 1}
                  >
                    <ChevronDown className="h-4 w-4" />
                  </Button>
                </div>

                {/* Grip icon */}
                <GripVertical className="h-5 w-5 shrink-0 text-muted-foreground/40" />

                {/* Field info */}
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-2">
                    <span className="font-medium text-foreground">
                      {field.label}
                    </span>
                    <Badge
                      variant={
                        field.field_type === "text" ? "secondary" : "default"
                      }
                    >
                      {field.field_type === "text" ? "Text" : "Multi-select"}
                    </Badge>
                    {field.required && (
                      <Badge variant="warning">Required</Badge>
                    )}
                    {!field.is_active && (
                      <Badge variant="destructive">Inactive</Badge>
                    )}
                  </div>
                  {field.description && (
                    <p className="mt-0.5 text-sm text-muted-foreground">
                      {field.description}
                    </p>
                  )}
                  {field.field_type === "multiselect" &&
                    field.options.length > 0 && (
                      <div className="mt-1.5 flex flex-wrap gap-1">
                        {field.options.map((opt) => (
                          <Badge
                            key={opt}
                            variant="outline"
                            className="text-xs"
                          >
                            {opt}
                          </Badge>
                        ))}
                      </div>
                    )}
                </div>

                {/* Actions */}
                <div className="flex items-center gap-2">
                  <Switch
                    checked={field.is_active}
                    onCheckedChange={() => handleToggleActive(field)}
                  />

                  <Button
                    variant="ghost"
                    size="icon"
                    onClick={() => openEditDialog(field)}
                  >
                    <Edit className="h-4 w-4" />
                  </Button>

                  <AlertDialog>
                    <AlertDialogTrigger asChild>
                      <Button
                        variant="ghost"
                        size="icon"
                        className="text-destructive hover:text-destructive"
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </AlertDialogTrigger>
                    <AlertDialogContent>
                      <AlertDialogHeader>
                        <AlertDialogTitle>Delete Field</AlertDialogTitle>
                        <AlertDialogDescription>
                          Are you sure you want to delete &quot;{field.label}
                          &quot;? This will also remove all participant responses
                          for this field. This action cannot be undone.
                        </AlertDialogDescription>
                      </AlertDialogHeader>
                      <AlertDialogFooter>
                        <AlertDialogCancel>Cancel</AlertDialogCancel>
                        <AlertDialogAction
                          onClick={() => handleDelete(field.id)}
                        >
                          Delete
                        </AlertDialogAction>
                      </AlertDialogFooter>
                    </AlertDialogContent>
                  </AlertDialog>
                </div>
              </div>
            </Card>
          ))}
        </div>
      )}
    </div>
    </AnimatedAdminPage>
  );
}
