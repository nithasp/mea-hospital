import { Component, EventEmitter, OnInit, Output } from "@angular/core";
import { FormControl } from "@angular/forms";
import { TranslocoService } from "@jsverse/transloco";
import { BaseComponent } from "@shared/components/base/base.component";
import { DEFAULT_PAGE_SIZE } from "@shared/constants/utility";
import { ScrollTypeEnum } from "@shared/enums/scroll-type.enum";
import { IDentalFavoritesFilters } from "@shared/models/interfaces/filters/IDentalFavorites";
import { DentalFavoritesViewModal } from "@shared/models/view/dental-favorites.view";
import { UtilityService } from "@shared/services/global-services/base/utility.service";
import { OpdWrapperService } from "@shared/services/local-services/wrapper/opd-wrapper.service";
import { IChipSet } from "@ui/chips/chips.interfaces";
import { switchMap, of, tap, map, skip } from 'rxjs';

@Component({
	selector: "app-favorite-orders",
	templateUrl: "./favorite-orders.component.html",
	styleUrls: ["./favorite-orders.component.scss"]
})
export class FavoriteOrdersComponent extends BaseComponent implements OnInit {
	@Output() createNewEvent: EventEmitter<boolean> = new EventEmitter<boolean>();
	@Output() gotoAllFavorite: EventEmitter<boolean> = new EventEmitter<boolean>();
	@Output() editFavorite: EventEmitter<DentalFavoritesViewModal> = new EventEmitter<DentalFavoritesViewModal>();
  @Output() topFavoriteClicked: EventEmitter<Array<DentalFavoritesViewModal>> = new EventEmitter<Array<DentalFavoritesViewModal>>();
  @Output() closingEvent: EventEmitter<void> = new EventEmitter<void>();

	public catalogChips: IChipSet[] = [];
	public isLoading: boolean;
	public unFavoritesLoading: boolean;
  public scrollEnum = ScrollTypeEnum;
	public favoritesData: DentalFavoritesViewModal[] = [];
	public pageConfig: IDentalFavoritesFilters = {
		page_no: 1,
		page_size: DEFAULT_PAGE_SIZE
	};
	public totalItems: number = 0;
  public totalPages: number = 0;
  public searchFormControl = new FormControl('')

	constructor(
		private opdWrapperService: OpdWrapperService,
		private utilityService: UtilityService,
		private translocoService: TranslocoService
	) {
    super()
    this.searchFormControl.valueChanges.pipe(
			skip(1),
			this.formControlChangePickUntil(),
      switchMap(res => {
        if (res) {

          this.pageConfig.page_no = 1;
          this.pageConfig.favorite_name = res;
        } else {
          this.pageConfig.page_no = 1;
          delete this.pageConfig.favorite_name;
        }
        this.isLoading = true;
        return this.opdWrapperService.getDentalAllFavorite(this.pageConfig).pipe(
					this.pickFirstOrUntil(),
          tap(response => {
            if (this.catalogChips.length === 0) {
              const topOrdered = response?.content?.slice(0, 5) ?? [];
              topOrdered.forEach((item, index) => {
                const chip = {
                  id: index,
                  value: item.favorite_name,
                  data:item
                };
                this.catalogChips.push(chip);
              });
            }
            this.favoritesData = response?.content ?? [];
            this.totalItems = response?.total_elements ?? 0;
            this.totalPages = response?.total_pages ?? 0;
          })
        );
      })
    ).subscribe({
      next: () => {
        this.isLoading = false;
      },
      error: err => this.utilityService.displayErrorSnackbarWithMessage(err.error?.data),
      complete: ()=> this.isLoading = false
    });
  }

	ngOnInit(): void {
		this.getFavoritesList();
    this.scrollListener(ScrollTypeEnum.DENTAL_FAVORITE_ORDER, this.totalItems, 15, () => {
			if (this.totalPages > Number(this.pageConfig.page_no)) {
				this.pageConfig.page_no = Number(this.pageConfig.page_no) + 1;
				this.getFavoritesList();
			}
		});
	}

	getFavoritesList(isSearched = false) {
		this.isLoading = true;
		this.opdWrapperService
			.getDentalAllFavorite(this.pageConfig)
			.pipe(this.pickFirstOrUntil())
			.subscribe({
				next: response => {
					if (this.catalogChips.length === 0) {
						const topOrdered = response?.content?.slice(0, 5) ?? [];
						topOrdered?.map((item, index) => {
							const chip = {
								id: index,
								value: item.favorite_name,
								data: item
							};
							this.catalogChips.push(chip);
						});
					}
					if(!isSearched){
						if(response?.content?.length){
							this.favoritesData.push(...response.content);
						}
						else {
							this.favoritesData = [];
						}
					}
					else {
						this.favoritesData = response?.content ?? [];
					}
					this.totalItems = response?.total_elements ?? 0;
					this.totalPages = response?.total_pages ?? 0;
				},
				error: err => this.utilityService.displayErrorSnackbarWithMessage(err.error?.data),
				complete: () => (this.isLoading = false)
			});
	}

	clickedNewFavorite() {
		this.createNewEvent.emit();
	}

	clickedAllFavorite() {
		this.gotoAllFavorite.emit();
	}

	public unFavoritesClicked(data: DentalFavoritesViewModal) {
    this.unFavoritesLoading = true;
		const params = {
			id: data.id
		};

		this.opdWrapperService.unDentalFavorites(params as any).subscribe({
			next: response => {
				const successMessage = this.translocoService.translate("removed_from_favorites",
        {favorite: data.favorite_name}, "opd");
				this.utilityService.showSnackBarCloseLabel(successMessage);
        this.pageConfig.page_no = 1;
        this.catalogChips.length = 0;
				this.getFavoritesList(true);
			},
      error: err => this.utilityService.displayErrorSnackbarWithMessage(err.error?.data),
      complete: () => (this.unFavoritesLoading = false)
		});
	}

	public editClicked(row: DentalFavoritesViewModal) {
		this.editFavorite.emit(row);
	}

  public clearFavoritesSearch(){
    this.closingEvent.emit()
  }

  public topFavoritesClicked(data:any){
     const dentalTreatment =  data.data;
     this.topFavoriteClicked.emit(dentalTreatment)
  }
}
