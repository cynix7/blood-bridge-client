"use client"

import * as React from "react"
import { motion } from "framer-motion"
import { DropletIcon, MailIcon, MapPinIcon, SearchIcon } from "lucide-react"
import { toast } from "sonner"

import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Button } from "@/components/ui/button"
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import { Label } from "@/components/ui/label"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { Skeleton } from "@/components/ui/skeleton"
import { searchDonors, type DonorSearchResult } from "@/lib/api/donors"
import { DISTRICTS, UPAZILAS_BY_DISTRICT } from "@/lib/bd-locations"
import { BLOOD_GROUPS } from "@/lib/constants"

function initials(name: string): string {
  return name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? "")
    .join("")
}

export function SearchDonorsClient() {
  const [bloodGroup, setBloodGroup] = React.useState<string | null>(null)
  const [district, setDistrict] = React.useState<string | null>(null)
  const [upazila, setUpazila] = React.useState<string | null>(null)

  const [donors, setDonors] = React.useState<DonorSearchResult[]>([])
  const [hasSearched, setHasSearched] = React.useState(false)
  const [isSearching, setIsSearching] = React.useState(false)

  const upazilas = district ? (UPAZILAS_BY_DISTRICT[district] ?? []) : []

  async function handleSearch(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()

    if (!bloodGroup && !district && !upazila) {
      toast.error("Please select at least one search filter.")
      return
    }

    setIsSearching(true)
    setHasSearched(true)
    try {
      const rows = await searchDonors({
        blood_group: bloodGroup ?? undefined,
        district: district ?? undefined,
        upazila: upazila ?? undefined,
      })
      setDonors(rows)
    } catch (err) {
      toast.error(
        err instanceof Error ? err.message : "Could not search donors."
      )
    } finally {
      setIsSearching(false)
    }
  }

  return (
    <div className="flex flex-col gap-8">
      <Card>
        <CardHeader>
          <CardTitle className="font-heading text-xl">
            Find Blood Donors
          </CardTitle>
          <CardDescription>
            Select blood group, district, and upazila to search for available
            donors.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form
            onSubmit={handleSearch}
            className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4 lg:items-end"
          >
            <div className="flex flex-col gap-2">
              <Label htmlFor="search-blood-group">Blood group</Label>
              <Select
                value={bloodGroup}
                onValueChange={(value) => setBloodGroup(value as string)}
              >
                <SelectTrigger id="search-blood-group" className="w-full">
                  <SelectValue placeholder="Select blood group" />
                </SelectTrigger>
                <SelectContent>
                  {BLOOD_GROUPS.map((group) => (
                    <SelectItem key={group} value={group}>
                      {group}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="flex flex-col gap-2">
              <Label htmlFor="search-district">District</Label>
              <Select
                value={district}
                onValueChange={(value) => {
                  setDistrict(value as string)
                  setUpazila(null)
                }}
              >
                <SelectTrigger id="search-district" className="w-full">
                  <SelectValue placeholder="Select district" />
                </SelectTrigger>
                <SelectContent>
                  {DISTRICTS.map((name) => (
                    <SelectItem key={name} value={name}>
                      {name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="flex flex-col gap-2">
              <Label htmlFor="search-upazila">Upazila</Label>
              <Select
                value={upazila}
                onValueChange={(value) => setUpazila(value as string)}
                disabled={!district}
              >
                <SelectTrigger id="search-upazila" className="w-full">
                  <SelectValue
                    placeholder={
                      district ? "Select upazila" : "Select a district first"
                    }
                  />
                </SelectTrigger>
                <SelectContent>
                  {upazilas.map((name) => (
                    <SelectItem key={name} value={name}>
                      {name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <Button type="submit" disabled={isSearching} className="w-full">
              <SearchIcon className="mr-2 size-4" />
              {isSearching ? "Searching…" : "Search"}
            </Button>
          </form>
        </CardContent>
      </Card>

      {isSearching ? (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          <Skeleton className="h-40 rounded-xl" />
          <Skeleton className="h-40 rounded-xl" />
          <Skeleton className="h-40 rounded-xl" />
        </div>
      ) : !hasSearched ? null : donors.length === 0 ? (
        <div className="rounded-lg border border-dashed p-10 text-center text-sm text-muted-foreground">
          No donors found matching your search criteria.
        </div>
      ) : (
        <section className="flex flex-col gap-4">
          <p className="text-sm text-muted-foreground">
            Found {donors.length} donor{donors.length === 1 ? "" : "s"}
          </p>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {donors.map((donor, index) => (
              <motion.div
                key={donor.id}
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.35, delay: Math.min(index * 0.05, 0.3) }}
                className="h-full"
              >
                <Card className="flex h-full flex-col justify-between transition-shadow duration-200 hover:shadow-md">
                <CardHeader className="flex flex-row items-start justify-between gap-3 space-y-0">
                  <div className="flex items-center gap-3">
                    <Avatar className="size-10">
                      {donor.image && (
                        <AvatarImage src={donor.image} alt={donor.name} />
                      )}
                      <AvatarFallback className="bg-primary/10 text-xs font-bold text-primary">
                        {initials(donor.name) || "?"}
                      </AvatarFallback>
                    </Avatar>
                    <CardTitle className="font-heading text-base">
                      {donor.name}
                    </CardTitle>
                  </div>
                  <span className="inline-flex items-center gap-1 rounded-full border border-primary/30 bg-primary/10 px-2.5 py-0.5 text-xs font-semibold text-primary">
                    <DropletIcon className="size-3.5" />
                    {donor.blood_group}
                  </span>
                </CardHeader>
                <CardContent className="flex flex-col gap-2 text-sm text-muted-foreground">
                  <div className="flex items-center gap-2">
                    <MapPinIcon className="size-4 shrink-0 text-primary/80" />
                    <span>
                      {donor.upazila}, {donor.district}
                    </span>
                  </div>
                  <div className="flex items-center gap-2">
                    <MailIcon className="size-4 shrink-0 text-primary/80" />
                    <span className="truncate">{donor.email}</span>
                  </div>
                </CardContent>
                </Card>
              </motion.div>
            ))}
          </div>
        </section>
      )}
    </div>
  )
}
