"use client"

import type React from "react"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"
import { useToast } from "@/hooks/use-toast"
import { TodoService, type NumberRange } from "@/lib/todos"
import { Plus } from "lucide-react"

interface AssignNumberRangeDialogProps {
  onAssign: (range: NumberRange) => void
  children?: React.ReactNode
}

export function AssignNumberRangeDialog({ onAssign, children }: AssignNumberRangeDialogProps) {
  const [open, setOpen] = useState(false)
  const [isLoading, setIsLoading] = useState(false)
  const [formData, setFormData] = useState({
    type: "" as const,
    startNumber: "",
    endNumber: "",
    assignedTo: "",
  })
  const { toast } = useToast()

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setIsLoading(true)

    try {
      const newRange = await TodoService.assignNumberRange(
        formData.type,
        Number.parseInt(formData.startNumber),
        Number.parseInt(formData.endNumber),
        formData.assignedTo,
        "Takım Lideri", // Mock - will be current user
      )

      onAssign(newRange)

      toast({
        title: "Numara Aralığı Atandı",
        description: `${formData.startNumber}-${formData.endNumber} aralığı ${formData.assignedTo}'a atandı.`,
      })

      setOpen(false)
      setFormData({
        type: "",
        startNumber: "",
        endNumber: "",
        assignedTo: "",
      })
    } catch (error) {
      toast({
        title: "Hata",
        description: "Numara aralığı atanırken bir hata oluştu.",
        variant: "destructive",
      })
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        {children || (
          <Button className="gap-2">
            <Plus className="h-4 w-4" />
            Numara Aralığı Ata
          </Button>
        )}
      </DialogTrigger>
      <DialogContent className="sm:max-w-[500px]">
        <DialogHeader>
          <DialogTitle>Numara Aralığı Ata</DialogTitle>
          <DialogDescription>Kullanıcıya numara aralığı atayın.</DialogDescription>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="type">Numara Türü</Label>
            <Select value={formData.type} onValueChange={(value: any) => setFormData({ ...formData, type: value })}>
              <SelectTrigger>
                <SelectValue placeholder="Numara türü seçin" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="vakif">Vakıf Numarası</SelectItem>
                <SelectItem value="fatura">Fatura Numarası</SelectItem>
                <SelectItem value="depozit1">Depozit Numarası 1</SelectItem>
                <SelectItem value="depozit2">Depozit Numarası 2</SelectItem>
                <SelectItem value="depozit3">Depozit Numarası 3</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="startNumber">Başlangıç Numarası</Label>
              <Input
                id="startNumber"
                type="number"
                value={formData.startNumber}
                onChange={(e) => setFormData({ ...formData, startNumber: e.target.value })}
                placeholder="1000"
                required
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="endNumber">Bitiş Numarası</Label>
              <Input
                id="endNumber"
                type="number"
                value={formData.endNumber}
                onChange={(e) => setFormData({ ...formData, endNumber: e.target.value })}
                placeholder="1200"
                required
              />
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="assignedTo">Atanan Kişi</Label>
            <Select
              value={formData.assignedTo}
              onValueChange={(value) => setFormData({ ...formData, assignedTo: value })}
            >
              <SelectTrigger>
                <SelectValue placeholder="Kişi seçin" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="Fuatcan">Fuatcan</SelectItem>
                <SelectItem value="Ahmet">Ahmet</SelectItem>
                <SelectItem value="Hasan">Hasan</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div className="text-sm text-muted-foreground">
            <p>
              Toplam:{" "}
              {formData.startNumber && formData.endNumber
                ? Number.parseInt(formData.endNumber) - Number.parseInt(formData.startNumber)
                : 0}{" "}
              adet numara
            </p>
          </div>

          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => setOpen(false)}>
              İptal
            </Button>
            <Button type="submit" disabled={isLoading}>
              {isLoading ? "Atanıyor..." : "Ata"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}
