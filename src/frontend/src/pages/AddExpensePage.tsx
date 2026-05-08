import { CategoryName, PaymentMode } from "@/backend";
import { PageHeader } from "@/components/ui/PageHeader";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Separator } from "@/components/ui/separator";
import { Textarea } from "@/components/ui/textarea";
import { DEMO_BRANCHES, DEMO_VENDORS } from "@/data/seed";
import { useNavigate } from "@tanstack/react-router";
import { AlertCircle, File, PlusCircle, Upload, X } from "lucide-react";
import { motion } from "motion/react";
import { useCallback, useRef, useState } from "react";
import { Controller, useForm } from "react-hook-form";
import { toast } from "sonner";

interface ExpenseFormValues {
  amount: string;
  date: string;
  category: string;
  vendorId: string;
  branchId: string;
  paymentMode: PaymentMode;
  notes: string;
}

const PAYMENT_MODES = [
  { value: PaymentMode.UPI, label: "UPI" },
  { value: PaymentMode.Card, label: "Credit / Debit Card" },
  { value: PaymentMode.BankTransfer, label: "Bank Transfer" },
  { value: PaymentMode.Cash, label: "Cash" },
  { value: PaymentMode.Other, label: "Other" },
];

function FieldError({ message }: { message?: string }) {
  if (!message) return null;
  return (
    <p
      data-ocid="add_expense.field_error"
      className="flex items-center gap-1 text-xs text-destructive mt-1"
    >
      <AlertCircle className="w-3 h-3" /> {message}
    </p>
  );
}

export function AddExpensePage() {
  const navigate = useNavigate();
  const [receipt, setReceipt] = useState<File | null>(null);
  const [dragging, setDragging] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const {
    register,
    handleSubmit,
    control,
    formState: { errors, isSubmitting },
  } = useForm<ExpenseFormValues>({
    defaultValues: {
      date: new Date().toISOString().split("T")[0],
      paymentMode: PaymentMode.UPI,
    },
  });

  const handleFileDrop = useCallback((files: FileList | null) => {
    if (!files?.[0]) return;
    const file = files[0];
    const allowed =
      file.type.startsWith("image/") || file.type === "application/pdf";
    if (!allowed) {
      toast.error("Only image or PDF files are accepted");
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      toast.error("File must be under 5MB");
      return;
    }
    setReceipt(file);
  }, []);

  const onSubmit = async (_data: ExpenseFormValues) => {
    await new Promise((r) => setTimeout(r, 800));
    toast.success("Expense submitted for approval", {
      description: "Your manager will review it shortly.",
    });
    navigate({ to: "/expenses" });
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3 }}
      className="p-6 max-w-2xl"
    >
      <PageHeader
        data-ocid="add_expense.header"
        title="Add Expense"
        description="Submit a new expense for approval"
        icon={PlusCircle}
      />

      <form onSubmit={handleSubmit(onSubmit)}>
        <div className="bg-card border border-border rounded-xl divide-y divide-border">
          {/* Basic Info */}
          <div className="p-5 space-y-4">
            <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
              Basic Info
            </p>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <Label htmlFor="amount">
                  Amount (\u20b9) <span className="text-destructive">*</span>
                </Label>
                <Input
                  data-ocid="add_expense.amount_input"
                  id="amount"
                  type="number"
                  step="0.01"
                  min="0.01"
                  placeholder="0.00"
                  className={errors.amount ? "border-destructive" : ""}
                  {...register("amount", {
                    required: "Amount is required",
                    min: { value: 0.01, message: "Amount must be positive" },
                    validate: (v) =>
                      !Number.isNaN(Number(v)) || "Enter a valid number",
                  })}
                />
                <FieldError message={errors.amount?.message} />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="date">
                  Date <span className="text-destructive">*</span>
                </Label>
                <Input
                  data-ocid="add_expense.date_input"
                  id="date"
                  type="date"
                  className={errors.date ? "border-destructive" : ""}
                  {...register("date", { required: "Date is required" })}
                />
                <FieldError message={errors.date?.message} />
              </div>
            </div>

            <div className="space-y-1.5">
              <Label>
                Category <span className="text-destructive">*</span>
              </Label>
              <Controller
                name="category"
                control={control}
                rules={{ required: "Category is required" }}
                render={({ field }) => (
                  <Select
                    onValueChange={field.onChange}
                    value={field.value ?? ""}
                  >
                    <SelectTrigger
                      data-ocid="add_expense.category_select"
                      className={errors.category ? "border-destructive" : ""}
                    >
                      <SelectValue placeholder="Select category" />
                    </SelectTrigger>
                    <SelectContent>
                      {Object.values(CategoryName).map((c) => (
                        <SelectItem key={c} value={c}>
                          {c}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                )}
              />
              <FieldError message={errors.category?.message} />
            </div>
          </div>

          {/* Vendor & Branch */}
          <div className="p-5 space-y-4">
            <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
              Vendor &amp; Location
            </p>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <Label>Vendor</Label>
                <Controller
                  name="vendorId"
                  control={control}
                  render={({ field }) => (
                    <Select
                      onValueChange={field.onChange}
                      value={field.value ?? ""}
                    >
                      <SelectTrigger data-ocid="add_expense.vendor_select">
                        <SelectValue placeholder="Select vendor" />
                      </SelectTrigger>
                      <SelectContent>
                        {DEMO_VENDORS.map((v) => (
                          <SelectItem
                            key={v.id.toString()}
                            value={v.id.toString()}
                          >
                            {v.name}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  )}
                />
              </div>
              <div className="space-y-1.5">
                <Label>Branch</Label>
                <Controller
                  name="branchId"
                  control={control}
                  render={({ field }) => (
                    <Select
                      onValueChange={field.onChange}
                      value={field.value ?? ""}
                    >
                      <SelectTrigger data-ocid="add_expense.branch_select">
                        <SelectValue placeholder="Select branch" />
                      </SelectTrigger>
                      <SelectContent>
                        {DEMO_BRANCHES.map((b) => (
                          <SelectItem
                            key={b.id.toString()}
                            value={b.id.toString()}
                          >
                            {b.name}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  )}
                />
              </div>
            </div>
          </div>

          {/* Payment Mode */}
          <div className="p-5 space-y-4">
            <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
              Payment Mode
            </p>
            <Controller
              name="paymentMode"
              control={control}
              render={({ field }) => (
                <RadioGroup
                  data-ocid="add_expense.payment_mode_select"
                  value={field.value}
                  onValueChange={field.onChange}
                  className="grid grid-cols-2 sm:grid-cols-3 gap-3"
                >
                  {PAYMENT_MODES.map((m) => (
                    <Label
                      key={m.value}
                      htmlFor={`mode-${m.value}`}
                      className={`flex items-center gap-2.5 rounded-lg border px-3 py-2.5 cursor-pointer transition-smooth ${
                        field.value === m.value
                          ? "border-primary bg-primary/5 text-primary"
                          : "border-border hover:border-muted-foreground/40"
                      }`}
                    >
                      <RadioGroupItem
                        id={`mode-${m.value}`}
                        value={m.value}
                        className="sr-only"
                      />
                      <span className="text-sm">{m.label}</span>
                    </Label>
                  ))}
                </RadioGroup>
              )}
            />
          </div>

          {/* Notes & Receipt */}
          <div className="p-5 space-y-4">
            <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
              Notes &amp; Receipt
            </p>
            <div className="space-y-1.5">
              <Label htmlFor="notes">Description / Notes</Label>
              <Textarea
                data-ocid="add_expense.notes_input"
                id="notes"
                placeholder="Describe the expense in detail..."
                rows={3}
                {...register("notes")}
              />
            </div>

            <div className="space-y-1.5">
              <Label>Receipt (optional)</Label>
              <input
                ref={fileInputRef}
                type="file"
                accept="image/*,application/pdf"
                className="hidden"
                onChange={(e) => handleFileDrop(e.target.files)}
              />
              {receipt ? (
                <motion.div
                  initial={{ opacity: 0, scale: 0.97 }}
                  animate={{ opacity: 1, scale: 1 }}
                  className="flex items-center justify-between gap-3 rounded-lg border border-border bg-muted/20 px-4 py-3"
                >
                  <div className="flex items-center gap-2.5">
                    <File className="w-5 h-5 text-primary shrink-0" />
                    <div>
                      <p className="text-sm font-medium truncate max-w-[260px]">
                        {receipt.name}
                      </p>
                      <p className="text-xs text-muted-foreground">
                        {(receipt.size / 1024).toFixed(1)} KB
                      </p>
                    </div>
                  </div>
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon"
                    className="h-7 w-7 shrink-0"
                    aria-label="Remove receipt"
                    onClick={() => setReceipt(null)}
                  >
                    <X className="w-4 h-4" />
                  </Button>
                </motion.div>
              ) : (
                <button
                  type="button"
                  data-ocid="add_expense.dropzone"
                  aria-label="Upload receipt file"
                  className={`w-full border-2 border-dashed rounded-lg p-8 text-center cursor-pointer transition-smooth ${
                    dragging
                      ? "border-primary bg-primary/5"
                      : "border-border hover:border-primary/40 hover:bg-muted/20"
                  }`}
                  onClick={() => fileInputRef.current?.click()}
                  onDragOver={(e) => {
                    e.preventDefault();
                    setDragging(true);
                  }}
                  onDragLeave={() => setDragging(false)}
                  onDrop={(e) => {
                    e.preventDefault();
                    setDragging(false);
                    handleFileDrop(e.dataTransfer.files);
                  }}
                >
                  <Upload className="w-7 h-7 mx-auto text-muted-foreground mb-2" />
                  <p className="text-sm font-medium text-foreground">
                    Drop receipt here or click to browse
                  </p>
                  <p className="text-xs text-muted-foreground mt-1">
                    JPG, PNG, PDF \u00b7 Max 5MB
                  </p>
                </button>
              )}
            </div>
          </div>
        </div>

        <Separator className="my-5" />

        <div className="flex gap-3">
          <Button
            data-ocid="add_expense.submit_button"
            type="submit"
            className="flex-1"
            disabled={isSubmitting}
          >
            {isSubmitting ? (
              <span className="flex items-center gap-2">
                <span className="w-4 h-4 border-2 border-current border-t-transparent rounded-full animate-spin" />
                Submitting...
              </span>
            ) : (
              "Submit for Approval"
            )}
          </Button>
          <Button
            data-ocid="add_expense.cancel_button"
            type="button"
            variant="outline"
            onClick={() => navigate({ to: "/expenses" })}
          >
            Cancel
          </Button>
        </div>
      </form>
    </motion.div>
  );
}
