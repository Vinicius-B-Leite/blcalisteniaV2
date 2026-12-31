import { PropsWithChildren } from "react"
import { QueryCacheProvider } from "./reactQuery/ReactQueryProvider"
import { IQueryCache } from "../IQueryCache"
import { ReactQueryService } from "./reactQuery/ReactQueryService"

export const QueryCacheServiceProvider: (props: PropsWithChildren) => React.JSX.Element =
	QueryCacheProvider

export const QueryCacheService: IQueryCache = ReactQueryService
