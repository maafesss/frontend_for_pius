import type { Store } from 'redux'
import { useDispatch, useSelector, useStore } from 'react-redux'
import type { AppDispatch, RootState } from '@app/store'

export const useAppDispatch = useDispatch.withTypes<AppDispatch>()
export const useAppSelector = useSelector.withTypes<RootState>()

export function useAppStore(): Store<RootState> {
  return useStore() as Store<RootState>
}
