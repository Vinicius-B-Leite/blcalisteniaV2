import { useQuery, useQueryClient } from "@tanstack/react-query"
import { useEffect } from "react"

type UseAppQueryParams<T> = {
	queryKey: unknown[]
	queryFn: () => Promise<T>
	onSuccess?(data: T): void
	onError?(error: unknown): void
	enabled?: boolean
}
export const useAppQuery = <T>(config: UseAppQueryParams<T>) => {
	const oneSecondInMs = 1000
	const oneMinuteInMs = oneSecondInMs * 60
	const fiveMinutesInMs = oneMinuteInMs * 5

	const queryClient = useQueryClient()
	const isEnabled = config.enabled ?? true

	const {
		isLoading,
		data,
		isSuccess,
		isError,
		refetch: _refetch,
		isRefetching,
		error,
	} = useQuery<T>({
		queryKey: config.queryKey,
		queryFn: config.queryFn,
		staleTime: fiveMinutesInMs,
		enabled: isEnabled,
	})

	useEffect(() => {
		if (isSuccess && data !== undefined) {
			config.onSuccess?.(data)
			return
		}

		if (isError) {
			config.onError?.(error)
		}
	}, [isSuccess, data, isError, error])

	const refetch = () => {
		if (isLoading || isRefetching) return
		_refetch()
	}

	// Para quem reage a eventos, como o foco da tela. A idade do cache é lida na hora, e
	// não do último render, que pode ser de antes de o cache vencer.
	const refetchIfStale = () => {
		const query = queryClient.getQueryCache().find({ queryKey: config.queryKey })
		if (!isEnabled || !query?.isStaleByTime(fiveMinutesInMs)) return
		_refetch({ cancelRefetch: false })
	}

	return {
		isLoading,
		isError, // continua verdadeiro com dados, quando é a atualização deles que falha
		data,
		refetch,
		refetchIfStale,
		isRefetching,
	}
}
