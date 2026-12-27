import { ArrowLeft } from 'lucide-react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import type { SavedLocation } from '../context/UserSessionContext'
import type { GeoSearchResult, LocationAirData } from '../types/airQuality'
import {
  DEFAULT_LOCATION,
  isCoordinateLocationName,
} from '../utils/airIndicator'
import { AirisLogo } from './AirisLogo'
import { LocationLiveBadge } from './LocationLiveBadge'
import { ProfileModal } from './ProfileModal'

interface ProfilePageProps {
  data: LocationAirData
  isLoading: boolean
  error: string | null
  isAtDefault: boolean
  onSelectLocation: (result: GeoSearchResult) => void
  onResetToDefault: () => void
}

interface ProfileRouteState {
  from?: string
}

export function ProfilePage({
  data,
  isLoading,
  error,
  isAtDefault,
  onSelectLocation,
  onResetToDefault,
}: ProfilePageProps) {
  const navigate = useNavigate()
  const location = useLocation()
  const routeState = location.state as ProfileRouteState | null
  const backTarget = routeState?.from === '/map' ? '/map' : '/'
  const backLabel =
    backTarget === '/map' ? 'Kembali ke Airis Map' : 'Kembali ke Beranda'

  const isUnavailable = data.current.indicator === 'Tidak Tersedia'

  const currentLocationLabel = isAtDefault
    ? 'FMIPA UGM, DI Yogyakarta'
    : isCoordinateLocationName(data.locationName)
      ? `Area Terpilih (${data.lat.toFixed(2)}, ${data.lon.toFixed(2)})`
      : data.locationName

  const currentCountry = isAtDefault
    ? 'Indonesia'
    : data.locationName.split(',').slice(-1)[0]?.trim() || ''

  const handleJumpToSaved = (loc: SavedLocation) => {
    const isDefaultCoord =
      Math.abs(loc.lat - DEFAULT_LOCATION.lat) < 0.002 &&
      Math.abs(loc.lon - DEFAULT_LOCATION.lon) < 0.002
    if (isDefaultCoord) {
      onResetToDefault()
    } else {
      onSelectLocation({
        id: Math.abs(Math.round(loc.lat * 1000 + loc.lon * 1000)),
        name: loc.name.split(',')[0].trim() || loc.name,
        country: loc.country,
        latitude: loc.lat,
        longitude: loc.lon,
      })
    }
    navigate(backTarget)
  }

  return (
    <div className="flex min-h-dvh flex-col bg-[#F8FAFC] text-[#0F172A]">
      <header className="relative z-[1100] shrink-0 bg-white px-4 sm:px-6 lg:px-8">
        <div className="w-full px-4 py-2.5 md:px-5 md:py-2.5">
          <div className="mx-auto flex w-full max-w-[1220px] items-center justify-between gap-3">
            <AirisLogo size="md" to="/" />

            <div className="flex items-center gap-2.5 sm:gap-3">
              <div className="hidden sm:block">
                <LocationLiveBadge
                  locationName={data.locationName}
                  isAtDefault={isAtDefault}
                  timeLabel={data.current.timeLabel}
                  isUnavailable={isUnavailable}
                  isLoading={isLoading}
                  error={error}
                />
              </div>

              <Link
                to={backTarget}
                className="inline-flex cursor-pointer items-center gap-2 rounded-full border border-[#E2E8F0] bg-[#F8FAFC] px-3.5 py-1.5 text-xs font-semibold text-[#0F172A] transition-colors hover:border-[#CBD5E1] hover:bg-white sm:px-4 sm:py-2"
              >
                <ArrowLeft
                  className="h-3.5 w-3.5 shrink-0"
                  strokeWidth={1.9}
                  aria-hidden="true"
                />
                <span>{backLabel}</span>
              </Link>
            </div>
          </div>
        </div>

        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 top-full"
        >
          <div className="absolute top-0 left-0 h-6 w-6 bg-[radial-gradient(circle_at_100%_100%,transparent_23px,#E5E7EB_23.5px,white_24px)]" />
          <div className="absolute inset-x-6 top-0 h-px bg-[#E5E7EB]" />
          <div className="absolute top-0 right-0 h-6 w-6 bg-[radial-gradient(circle_at_0%_100%,transparent_23px,#E5E7EB_23.5px,white_24px)]" />
        </div>
      </header>

      <main className="mx-auto flex w-full max-w-[1220px] flex-1 flex-col px-4 pt-8 pb-12 sm:px-6 sm:pt-10 lg:px-8">
        <ProfileModal
          isOpen={true}
          variant="page"
          onClose={() => navigate(backTarget)}
          data={data}
          currentLocationLabel={currentLocationLabel}
          currentCountry={currentCountry}
          onJumpToSaved={handleJumpToSaved}
        />
      </main>
    </div>
  )
}
