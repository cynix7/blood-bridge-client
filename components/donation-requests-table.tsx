"use client"

import * as React from "react"
import { useRouter } from "next/navigation"
import { EyeIcon, PencilIcon, Trash2Icon } from "lucide-react"

import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog"
import { Button } from "@/components/ui/button"
import { cn } from "cn"

import {
  STATUS_LABEL,
  type DonationRequest,
  type DonationStatus,
} from "@/lib/donation-requests"

// Static Tailwind classes per status (never build class names dynamically).
const STATUS_BADGE_CLASSES: Record<DonationStatus, string> = {
  pending:
    "border-amber-500/30 bg-amber-500/10 text-amber-600 dark:text-amber-400",
  inprogress:
    "border-sky-500/30 bg-sky-500/10 text-sky-600 dark:text-sky-400",
  done: "border-emerald-500/30 bg-emerald-500/10 text-emerald-600 dark:text-emerald-400",
  canceled: "border-border bg-muted text-muted-foreground",
}

function StatusBadge({ status }: { status: DonationStatus }) {
  return (
    <span
      className={cn(
        "inline-flex items-center rounded-full border px-2 py-0.5 text-xs font-medium whitespace-nowrap",
        STATUS_BADGE_CLASSES[status]
      )}
    >
      {STATUS_LABEL[status]}
    </span>
  )
}

type DonationRequestsTableProps = {
  requests: DonationRequest[]
  /** Called with the new status when the donor clicks Done / Cancel. */
  onStatusChange: (id: string, status: DonationStatus) => void
  /** Called after the donor confirms the delete in the modal. */
  onDeleteRequest: (id: string) => void
  /**
   * Show the Edit / Delete / View buttons. Pass `false` for volunteers,
   * who may only see the requests (with filtering) and update the
   * donation status (Done / Cancel) — nothing else.
   */
  canManage?: boolean
}

export function DonationRequestsTable({
  requests,
  onStatusChange,
  onDeleteRequest,
  canManage = true,
}: DonationRequestsTableProps) {
  const router = useRouter()
  const [pendingDelete, setPendingDelete] =
    React.useState<DonationRequest | null>(null)

  return (
    <>
      <div className="overflow-x-auto rounded-xl border">
        <table className="w-full min-w-[900px] text-sm">
          <thead>
            <tr className="bg-muted/50 text-left text-xs font-medium tracking-wide text-muted-foreground uppercase">
              <th className="px-3 py-2.5">Recipient</th>
              <th className="px-3 py-2.5">Location</th>
              <th className="px-3 py-2.5">Donation date</th>
              <th className="px-3 py-2.5">Donation time</th>
              <th className="px-3 py-2.5">Blood group</th>
              <th className="px-3 py-2.5">Status</th>
              <th className="px-3 py-2.5">Donor information</th>
              <th className="px-3 py-2.5 text-right">Actions</th>
            </tr>
          </thead>
          <tbody>
            {requests.map((request) => (
              <tr
                key={request.id}
                className="border-t border-border/60 align-top"
              >
                <td className="px-3 py-2.5 font-medium">
                  {request.recipient_name}
                </td>
                <td className="px-3 py-2.5 text-muted-foreground">
                  {request.recipient_upazila}, {request.recipient_district}
                </td>
                <td className="px-3 py-2.5 whitespace-nowrap">
                  {request.donation_date}
                </td>
                <td className="px-3 py-2.5 whitespace-nowrap">
                  {request.donation_time}
                </td>
                <td className="px-3 py-2.5">
                  <span className="rounded-md border bg-background px-2 py-0.5 text-xs font-medium">
                    {request.blood_group}
                  </span>
                </td>
                <td className="px-3 py-2.5">
                  <StatusBadge status={request.status} />
                </td>
                <td className="px-3 py-2.5">
                  {request.status === "inprogress" ? (
                    <div className="flex flex-col">
                      <span className="font-medium">
                        {request.donor_name ?? "—"}
                      </span>
                      {request.donor_email && (
                        <span className="text-xs text-muted-foreground">
                          {request.donor_email}
                        </span>
                      )}
                    </div>
                  ) : (
                    <span className="text-muted-foreground">—</span>
                  )}
                </td>
                <td className="px-3 py-2.5">
                  <div className="flex flex-wrap items-center justify-end gap-1.5">
                    {/* Done / Cancel only while the request is inprogress —
                        once it's done or canceled they disappear again. */}
                    {request.status === "inprogress" && (
                      <>
                        <Button
                          size="sm"
                          variant="outline"
                          className="text-emerald-600 hover:text-emerald-700 dark:text-emerald-400"
                          onClick={() => onStatusChange(request.id, "done")}
                        >
                          Done
                        </Button>
                        <Button
                          size="sm"
                          variant="outline"
                          className="text-destructive hover:text-destructive"
                          onClick={() =>
                            onStatusChange(request.id, "canceled")
                          }
                        >
                          Cancel
                        </Button>
                      </>
                    )}

                    {canManage && (
                      <>
                        <Button
                          size="icon-sm"
                          variant="ghost"
                          title="Edit donation request"
                          aria-label="Edit donation request"
                          onClick={() =>
                            router.push(
                              `/dashboard/edit-donation-request/${request.id}`
                            )
                          }
                        >
                          <PencilIcon />
                        </Button>
                        <Button
                          size="icon-sm"
                          variant="ghost"
                          className="text-destructive hover:text-destructive"
                          title="Delete donation request"
                          aria-label="Delete donation request"
                          onClick={() => setPendingDelete(request)}
                        >
                          <Trash2Icon />
                        </Button>
                        <Button
                          size="icon-sm"
                          variant="ghost"
                          title="View donation request details"
                          aria-label="View donation request details"
                          onClick={() =>
                            router.push(
                              `/dashboard/donation-request/${request.id}`
                            )
                          }
                        >
                          <EyeIcon />
                        </Button>
                      </>
                    )}
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Delete confirmation modal */}
      <AlertDialog
        open={pendingDelete !== null}
        onOpenChange={(open) => {
          if (!open) setPendingDelete(null)
        }}
      >
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete donation request?</AlertDialogTitle>
            <AlertDialogDescription>
              This will permanently delete the blood request for{" "}
              {pendingDelete?.recipient_name}. This action cannot be undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction
              variant="destructive"
              onClick={() => {
                if (pendingDelete) onDeleteRequest(pendingDelete.id)
                setPendingDelete(null)
              }}
            >
              Delete
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  )
}
