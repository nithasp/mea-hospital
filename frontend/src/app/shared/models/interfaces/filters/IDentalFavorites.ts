import { ICommonFiltersV2 } from "@shared/models/interfaces/base/IFiltersV2";

export interface IDentalFavoritesFilters extends ICommonFiltersV2 {
  favorite_name?: string | null; 
}