'use client'

import React from "react"

import { useState, useEffect, useCallback } from 'react'
import { parseNIC, formatDate, type NICInfo } from '@/lib/nic-parser'
import { Input } from '@/components/ui/input'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Search, User, Calendar, MapPin, Briefcase, Loader2, Sparkles, AlertCircle } from 'lucide-react'

interface UserData {
  "S/N": string
  "Title": string
  "Preferred Name": string
  "Full Name": string
  "Name with Initials": string
  "ID No": string
  "Corporate Title": string
  "Functional Title": string
  "Location/ Branch": string
}

export function NICSearch() {
  const [nic, setNic] = useState('')
  const [nicInfo, setNicInfo] = useState<NICInfo | null>(null)
  const [userData, setUserData] = useState<UserData | null>(null)
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [showQuickInfo, setShowQuickInfo] = useState(false)

  // Parse NIC in real-time as user types
  useEffect(() => {
    if (nic.length >= 9) {
      const info = parseNIC(nic)
      setNicInfo(info)
      if (info.isValid) {
        setShowQuickInfo(true)
      }
    } else {
      setNicInfo(null)
      setShowQuickInfo(false)
    }
  }, [nic])

  const searchUser = useCallback(async () => {
    if (!nic || !nicInfo?.isValid) return

    setIsLoading(true)
    setError(null)
    setUserData(null)

    try {
      const response = await fetch(`/api/search?nic=${encodeURIComponent(nic.trim())}`)
      const data = await response.json()
      
      if (!response.ok) {
        setError(data.error || 'No user found with this NIC number')
        return
      }
      
      setUserData(data.user as UserData)
    } catch {
      setError('Failed to fetch user data')
    } finally {
      setIsLoading(false)
    }
  }, [nic, nicInfo?.isValid])

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && nicInfo?.isValid) {
      searchUser()
    }
  }

  const resetSearch = () => {
    setNic('')
    setNicInfo(null)
    setUserData(null)
    setError(null)
    setShowQuickInfo(false)
  }

  return (
    <div className="w-full max-w-md mx-auto space-y-4">
      {/* Search Input */}
      <div className="space-y-2">
        <div className="relative">
          <Input
            type="text"
            placeholder="Enter NIC (e.g., 911234567V or 199012300123)"
            value={nic}
            onChange={(e) => setNic(e.target.value.toUpperCase())}
            onKeyDown={handleKeyDown}
            className="h-14 text-lg pl-4 pr-12 rounded-2xl border-2 transition-all duration-300 focus:border-primary focus:ring-4 focus:ring-primary/20"
            maxLength={12}
          />
          {nic && (
            <button
              onClick={resetSearch}
              className="absolute right-4 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground transition-colors"
            >
              <span className="sr-only">Clear</span>
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
          )}
        </div>

        {/* Format indicator */}
        {nicInfo && (
          <div className="flex items-center gap-2 px-1 animate-in fade-in slide-in-from-top-2 duration-300">
            {nicInfo.isValid ? (
              <Badge variant="secondary" className="bg-emerald-100 text-emerald-700 border-0">
                {nicInfo.format === 'old' ? 'Old Format (Pre-2016)' : 'New Format (Smart NIC)'}
              </Badge>
            ) : (
              <Badge variant="destructive" className="animate-pulse">
                Invalid NIC Format
              </Badge>
            )}
          </div>
        )}
      </div>

      {/* Quick Info Card - Shows birthday etc while typing */}
      {showQuickInfo && nicInfo?.isValid && !userData && !isLoading && (
        <Card className="animate-in fade-in slide-in-from-bottom-4 duration-500 border-2 border-dashed border-primary/30 bg-gradient-to-br from-primary/5 to-transparent">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-primary animate-pulse" />
              Quick Info from NIC
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            <div className="grid grid-cols-2 gap-3">
              <div className="flex items-center gap-2 p-2 rounded-lg bg-background">
                <Calendar className="w-4 h-4 text-primary" />
                <div>
                  <p className="text-xs text-muted-foreground">Birthday</p>
                  <p className="text-sm font-medium">
                    {nicInfo.birthDate ? formatDate(nicInfo.birthDate) : 'N/A'}
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-2 p-2 rounded-lg bg-background">
                <User className="w-4 h-4 text-primary" />
                <div>
                  <p className="text-xs text-muted-foreground">Gender</p>
                  <p className="text-sm font-medium">{nicInfo.gender}</p>
                </div>
              </div>
              <div className="flex items-center gap-2 p-2 rounded-lg bg-background">
                <span className="text-lg">{nicInfo.zodiacSign?.split(' ')[1]}</span>
                <div>
                  <p className="text-xs text-muted-foreground">Zodiac</p>
                  <p className="text-sm font-medium">{nicInfo.zodiacSign?.split(' ')[0]}</p>
                </div>
              </div>
              <div className="flex items-center gap-2 p-2 rounded-lg bg-background">
                <span className="text-lg">🎂</span>
                <div>
                  <p className="text-xs text-muted-foreground">Age</p>
                  <p className="text-sm font-medium">{nicInfo.age} years</p>
                </div>
              </div>
            </div>

            <Button 
              onClick={searchUser} 
              className="w-full h-12 rounded-xl text-base font-medium transition-all duration-300 hover:scale-[1.02] active:scale-[0.98]"
            >
              <Search className="w-5 h-5 mr-2" />
              Search Full Details
            </Button>
          </CardContent>
        </Card>
      )}

      {/* Loading State */}
      {isLoading && (
        <Card className="animate-in fade-in duration-300 overflow-hidden">
          <CardContent className="p-6">
            <div className="flex flex-col items-center justify-center space-y-4">
              <div className="relative">
                <div className="w-16 h-16 rounded-full border-4 border-primary/20 animate-pulse" />
                <Loader2 className="w-16 h-16 text-primary animate-spin absolute top-0 left-0" />
              </div>
              <div className="text-center space-y-1">
                <p className="font-medium">Searching database...</p>
                <p className="text-sm text-muted-foreground">Finding user details</p>
              </div>
              
              {/* Show quick info during loading */}
              {nicInfo?.isValid && (
                <div className="w-full pt-4 border-t space-y-2 animate-in fade-in duration-500">
                  <p className="text-xs text-muted-foreground text-center">Meanwhile, from your NIC:</p>
                  <div className="flex justify-center gap-4 text-sm">
                    <span className="flex items-center gap-1">
                      <Calendar className="w-3 h-3" />
                      {nicInfo.age} yrs
                    </span>
                    <span className="flex items-center gap-1">
                      <User className="w-3 h-3" />
                      {nicInfo.gender}
                    </span>
                    <span>{nicInfo.zodiacSign}</span>
                  </div>
                </div>
              )}
            </div>
          </CardContent>
        </Card>
      )}

      {/* Error State */}
      {error && !isLoading && (
        <Card className="animate-in fade-in slide-in-from-bottom-4 duration-300 border-destructive/50 bg-destructive/5">
          <CardContent className="p-6">
            <div className="flex flex-col items-center text-center space-y-3">
              <div className="w-12 h-12 rounded-full bg-destructive/10 flex items-center justify-center">
                <AlertCircle className="w-6 h-6 text-destructive" />
              </div>
              <div>
                <p className="font-medium text-destructive">{error}</p>
                <p className="text-sm text-muted-foreground mt-1">Try another NIC number</p>
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      {/* User Data Display */}
      {userData && !isLoading && (
        <Card className="animate-in fade-in slide-in-from-bottom-4 duration-500 shadow-lg border-0 bg-gradient-to-br from-background to-muted/30">
          <CardHeader className="pb-2">
            <div className="flex items-center gap-4">
              <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-primary to-primary/70 flex items-center justify-center text-primary-foreground text-2xl font-bold shadow-lg">
                {userData["Preferred Name"]?.charAt(0) || userData["Full Name"]?.charAt(0)}
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2">
                  <Badge variant="secondary" className="text-xs">{userData["Title"]}</Badge>
                  <CardTitle className="text-xl truncate">{userData["Preferred Name"]}</CardTitle>
                </div>
                <p className="text-sm text-muted-foreground">{userData["Full Name"]}</p>
                <p className="text-xs text-muted-foreground font-mono mt-1">{userData["ID No"]}</p>
              </div>
            </div>
          </CardHeader>
          <CardContent className="space-y-4">
            {/* Birthday & Personal Info */}
            {nicInfo?.isValid && (
              <div className="grid grid-cols-3 gap-2 p-3 rounded-xl bg-primary/5">
                <div className="text-center">
                  <p className="text-2xl font-bold text-primary">{nicInfo.age}</p>
                  <p className="text-xs text-muted-foreground">Years Old</p>
                </div>
                <div className="text-center border-x border-border">
                  <p className="text-2xl">{nicInfo.zodiacSign?.split(' ')[1]}</p>
                  <p className="text-xs text-muted-foreground">{nicInfo.zodiacSign?.split(' ')[0]}</p>
                </div>
                <div className="text-center">
                  <p className="text-2xl">{nicInfo.gender === 'Male' ? '👨' : '👩'}</p>
                  <p className="text-xs text-muted-foreground">{nicInfo.gender}</p>
                </div>
              </div>
            )}

            {/* Details List */}
            <div className="space-y-3">
              {nicInfo?.birthDate && (
                <InfoRow 
                  icon={<Calendar className="w-4 h-4" />} 
                  label="Birthday" 
                  value={formatDate(nicInfo.birthDate)} 
                />
              )}
              {userData["Name with Initials"] && (
                <InfoRow 
                  icon={<User className="w-4 h-4" />} 
                  label="Name with Initials" 
                  value={userData["Name with Initials"]} 
                />
              )}
              {userData["Corporate Title"] && (
                <InfoRow 
                  icon={<Briefcase className="w-4 h-4" />} 
                  label="Corporate Title" 
                  value={userData["Corporate Title"]} 
                />
              )}
              {userData["Functional Title"] && (
                <InfoRow 
                  icon={<Briefcase className="w-4 h-4" />} 
                  label="Functional Title" 
                  value={userData["Functional Title"]} 
                />
              )}
              {userData["Location/ Branch"] && (
                <InfoRow 
                  icon={<MapPin className="w-4 h-4" />} 
                  label="Location / Branch" 
                  value={userData["Location/ Branch"]} 
                />
              )}
            </div>

            <Button 
              variant="outline" 
              onClick={resetSearch} 
              className="w-full mt-4 rounded-xl bg-transparent"
            >
              Search Another
            </Button>
          </CardContent>
        </Card>
      )}
    </div>
  )
}

function InfoRow({ icon, label, value }: { icon: React.ReactNode; label: string; value: string }) {
  return (
    <div className="flex items-start gap-3 p-2 rounded-lg hover:bg-muted/50 transition-colors">
      <div className="w-8 h-8 rounded-lg bg-muted flex items-center justify-center text-muted-foreground shrink-0">
        {icon}
      </div>
      <div className="min-w-0 flex-1">
        <p className="text-xs text-muted-foreground">{label}</p>
        <p className="text-sm font-medium truncate">{value}</p>
      </div>
    </div>
  )
}
