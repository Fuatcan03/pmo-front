// components/tickets/reply-form.tsx
"use client"

import type React from "react"

import { useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import * as z from "zod"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Textarea } from "@/components/ui/textarea"
import { Input } from "@/components/ui/input"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Label } from "@/components/ui/label"
import { Checkbox } from "@/components/ui/checkbox"
import { Loader2, Plus, X } from "lucide-react"
import type { TicketReplyCreateData } from "@/types/ticket-reply"
import { useState } from "react"

const formSchema = z.object({
  content: z.string().min(1, "Mesaj alanı zorunludur"),
  responseType: z.enum(["comment", "status_change", "assignment", "resolution"]),
  isInternal: z.boolean(),
  to: z.string().optional(),
  cc: z.string().optional(),
  bcc: z.string().optional(),
  attachments: z.array(z.instanceof(File)).optional(),
})

type FormData = z.infer<typeof formSchema>

interface ReplyFormProps {
  onSubmit: (data: TicketReplyCreateData & { attachments?: File[] }) => Promise<void>
  isSubmitting: boolean
  defaultTo?: string
  defaultCustomerName?: string
}

export function ReplyForm({ onSubmit, isSubmitting, defaultTo, defaultCustomerName }: ReplyFormProps) {
  const [toRecipients, setToRecipients] = useState<string[]>(defaultTo ? [defaultTo] : [])
  const [ccRecipients, setCcRecipients] = useState<string[]>([])
  const [bccRecipients, setBccRecipients] = useState<string[]>([])
  const [newTo, setNewTo] = useState("")
  const [newCc, setNewCc] = useState("")
  const [newBcc, setNewBcc] = useState("")

  const {
    register,
    handleSubmit,
    formState: { errors },
    setValue,
    watch,
  } = useForm<FormData>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      content: "",
      responseType: "comment",
      isInternal: false,
      to: defaultTo || "",
      cc: "",
      bcc: "",
      attachments: undefined,
    },
  })

  const onSubmitForm = async (data: FormData) => {
    await onSubmit({
      ...data,
      to: toRecipients.join(", "),
      cc: ccRecipients.join(", "),
      bcc: bccRecipients.join(", "),
      ticket: 0, // This will be set by parent
    })
  }

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || [])
    setValue("attachments", files)
  }

  const responseType = watch("responseType")
  const isInternal = watch("isInternal")

  const addToRecipient = () => {
    if (newTo && !toRecipients.includes(newTo)) {
      setToRecipients([...toRecipients, newTo])
      setNewTo("")
    }
  }

  const removeToRecipient = (email: string) => {
    setToRecipients(toRecipients.filter((e) => e !== email))
  }

  const addCcRecipient = () => {
    if (newCc && !ccRecipients.includes(newCc)) {
      setCcRecipients([...ccRecipients, newCc])
      setNewCc("")
    }
  }

  const removeCcRecipient = (email: string) => {
    setCcRecipients(ccRecipients.filter((e) => e !== email))
  }

  const addBccRecipient = () => {
    if (newBcc && !bccRecipients.includes(newBcc)) {
      setBccRecipients([...bccRecipients, newBcc])
      setNewBcc("")
    }
  }

  const removeBccRecipient = (email: string) => {
    setBccRecipients(bccRecipients.filter((e) => e !== email))
  }

  return (
    <Card className="border-none shadow-lg">
      <CardHeader>
        <CardTitle className="text-lg font-semibold">Yanıt Gönder</CardTitle>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit(onSubmitForm)} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="responseType">Yanıt Türü</Label>
            <Select
              value={responseType}
              onValueChange={(value: "comment" | "status_change" | "assignment" | "resolution") =>
                setValue("responseType", value)
              }
            >
              <SelectTrigger className="w-full">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="comment">Email Yanıtı (Devam Ediyor)</SelectItem>
                <SelectItem value="status_change">Durum Değişikliği</SelectItem>
                <SelectItem value="assignment">Atama</SelectItem>
                <SelectItem value="resolution">Çözüm (Tamamlandı)</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div className="flex items-center space-x-2">
            <Checkbox
              id="isInternal"
              checked={isInternal}
              onCheckedChange={(checked) => setValue("isInternal", !!checked)}
            />
            <Label htmlFor="isInternal" className="text-sm font-normal">
              İç not (müşteriye gönderme)
            </Label>
          </div>

          {!isInternal && (
            <div className="space-y-2">
              <Label>Kime (To)</Label>
              <div className="flex gap-2">
                <Input
                  type="email"
                  placeholder="Email adresi ekle"
                  value={newTo}
                  onChange={(e) => setNewTo(e.target.value)}
                  onKeyPress={(e) => e.key === "Enter" && (e.preventDefault(), addToRecipient())}
                  disabled={isSubmitting}
                />
                <Button type="button" onClick={addToRecipient} size="sm" disabled={isSubmitting}>
                  <Plus className="h-4 w-4" />
                </Button>
              </div>
              <div className="flex flex-wrap gap-2">
                {toRecipients.map((email) => (
                  <div
                    key={email}
                    className="flex items-center gap-1 bg-blue-100 text-blue-800 px-2 py-1 rounded-md text-sm"
                  >
                    <span>{email}</span>
                    <button
                      type="button"
                      onClick={() => removeToRecipient(email)}
                      className="hover:bg-blue-200 rounded-full p-0.5"
                    >
                      <X className="h-3 w-3" />
                    </button>
                  </div>
                ))}
              </div>
              {defaultCustomerName && toRecipients.length === 0 && (
                <p className="text-xs text-gray-500">
                  Default: {defaultCustomerName} ({defaultTo})
                </p>
              )}
            </div>
          )}

          {!isInternal && (
            <div className="space-y-2">
              <Label>CC (Kopya)</Label>
              <div className="flex gap-2">
                <Input
                  type="email"
                  placeholder="CC email adresi ekle"
                  value={newCc}
                  onChange={(e) => setNewCc(e.target.value)}
                  onKeyPress={(e) => e.key === "Enter" && (e.preventDefault(), addCcRecipient())}
                  disabled={isSubmitting}
                />
                <Button type="button" onClick={addCcRecipient} size="sm" disabled={isSubmitting}>
                  <Plus className="h-4 w-4" />
                </Button>
              </div>
              <div className="flex flex-wrap gap-2">
                {ccRecipients.map((email) => (
                  <div
                    key={email}
                    className="flex items-center gap-1 bg-gray-100 text-gray-800 px-2 py-1 rounded-md text-sm"
                  >
                    <span>{email}</span>
                    <button
                      type="button"
                      onClick={() => removeCcRecipient(email)}
                      className="hover:bg-gray-200 rounded-full p-0.5"
                    >
                      <X className="h-3 w-3" />
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}

          {!isInternal && (
            <div className="space-y-2">
              <Label>BCC (Gizli Kopya)</Label>
              <div className="flex gap-2">
                <Input
                  type="email"
                  placeholder="BCC email adresi ekle"
                  value={newBcc}
                  onChange={(e) => setNewBcc(e.target.value)}
                  onKeyPress={(e) => e.key === "Enter" && (e.preventDefault(), addBccRecipient())}
                  disabled={isSubmitting}
                />
                <Button type="button" onClick={addBccRecipient} size="sm" disabled={isSubmitting}>
                  <Plus className="h-4 w-4" />
                </Button>
              </div>
              <div className="flex flex-wrap gap-2">
                {bccRecipients.map((email) => (
                  <div
                    key={email}
                    className="flex items-center gap-1 bg-gray-100 text-gray-800 px-2 py-1 rounded-md text-sm"
                  >
                    <span>{email}</span>
                    <button
                      type="button"
                      onClick={() => removeBccRecipient(email)}
                      className="hover:bg-gray-200 rounded-full p-0.5"
                    >
                      <X className="h-3 w-3" />
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}

          <div className="space-y-2">
            <Label htmlFor="content">Mesaj</Label>
            <Textarea
              id="content"
              {...register("content")}
              placeholder="Yanıtınızı buraya yazın..."
              rows={6}
              disabled={isSubmitting}
              className={errors.content ? "border-red-500" : ""}
            />
            {errors.content && <p className="text-sm text-red-500">{errors.content.message}</p>}
          </div>

          <div className="space-y-2">
            <Label htmlFor="attachments">Dosya Ekle</Label>
            <input
              type="file"
              multiple
              onChange={handleFileChange}
              className="w-full text-sm text-gray-500 file:mr-4 file:py-2 file:px-4 file:rounded-lg file:border-0 file:text-sm file:font-medium file:bg-primary/10 file:text-primary hover:file:bg-primary/20 disabled:opacity-50"
              disabled={isSubmitting}
            />
          </div>

          <Button type="submit" disabled={isSubmitting} className="w-full flex items-center justify-center">
            {isSubmitting ? (
              <>
                <Loader2 className="animate-spin mr-2 h-4 w-4" />
                Gönderiliyor...
              </>
            ) : (
              "Yanıtı Gönder"
            )}
          </Button>
        </form>
      </CardContent>
    </Card>
  )
}
