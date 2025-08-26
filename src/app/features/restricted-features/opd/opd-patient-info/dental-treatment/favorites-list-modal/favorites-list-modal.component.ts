import { AfterViewInit, Component, OnInit } from "@angular/core";
import { FormControl } from "@angular/forms";
import { MatDialogRef } from "@angular/material/dialog";
import { PageEvent } from "@angular/material/paginator";
import { TranslocoService } from "@jsverse/transloco";
import { BaseComponent } from "@shared/components/base/base.component";
import { DEFAULT_PAGE_SIZE, TABLE_LOAD_DELAY } from "@shared/constants/utility";
import { ICommonFiltersV2 } from "@shared/models/interfaces/base/IFiltersV2";
import { IDentalFavoritesFilters } from "@shared/models/interfaces/filters/IDentalFavorites";
import { DentalFavoritesViewModal } from "@shared/models/view/dental-favorites.view";
import { UtilityService } from "@shared/services/global-services/base/utility.service";
import { OpdWrapperService } from "@shared/services/local-services/wrapper/opd-wrapper.service";
import { IChipSet } from "@ui/chips/chips.interfaces";
import { ITableColumn } from "@ui/tables/generic-table/model/generic-table.model";
import { of, switchMap } from "rxjs";

@Component({
	selector: "app-favorites-list-modal",
	templateUrl: "./favorites-list-modal.component.html",
	styleUrls: ["./favorites-list-modal.component.scss"]
})
export class FavoritesListModalComponent extends BaseComponent implements AfterViewInit {
	public isLoading: boolean = false;
	public columns: ITableColumn<DentalFavoritesViewModal>[] = [];
	public pageConfig: IDentalFavoritesFilters = {
		page_no: 1,
		page_size: DEFAULT_PAGE_SIZE
	};
	public totalItems: number = 0;
	public favoritesData: DentalFavoritesViewModal[] = [];
	public selectedDentalFavorites: DentalFavoritesViewModal[] = [];
  public searchFormControl = new FormControl('')

  constructor(
    private matDialogRef: MatDialogRef<FavoritesListModalComponent>,
		private opdWrapperService: OpdWrapperService,
		private utilityService: UtilityService,
		private translocoService: TranslocoService
	) {
    super()
    this.searchFormControl.valueChanges.pipe(
      switchMap(res => {
        if (res) {
          this.pageConfig.favorite_name = res;
        } else {
          delete this.pageConfig.favorite_name;
        }
        return of(this.pageConfig);
      })
    ).subscribe(res => {
      // todo switchMap is not working need to fix
      this.getFavoritesList();
    });
  }

	get pageNumber(): number {
		return (this.pageConfig.page_no as number) || 1;
	}

	get patientPageNumber(): number {
		return 1;
	}

  public pageChanged(data: PageEvent) {
		this.setFilterPageV2(this.pageConfig, data);
		this.getFavoritesList();
	}

	ngAfterViewInit() {
		setTimeout(() => {
			this.setTableConfig();
			this.getFavoritesList();
		}, TABLE_LOAD_DELAY);
	}

	getFavoritesList() {
    this.isLoading = true;
		this.opdWrapperService
			.getDentalAllFavorite(this.pageConfig)
			.pipe(this.pickFirstOrUntil())
			.subscribe({
				next: response => {
					this.favoritesData = response?.content ?? [];
					this.totalItems = response?.total_elements ?? 0;
				},
				error: err =>
					this.utilityService.displayErrorSnackbarWithMessage(err.error?.data),
				complete: () => this.isLoading = false
		});
	}

	private setTableConfig() {
		this.columns = [
			{
				columnLabel: this.translocoService.selectTranslate("title_name", {}, "opd"),
				valueFieldPath: ["favorite_name"],
				fieldId: "title_name",
				minWidth: "120px",
				show: true,
			},
			{
				columnLabel: this.translocoService.selectTranslate("dental_treatment", {}, "opd"),
				valueFieldPath: ["item_id"],
				fieldId: "dental_treatment",
				minWidth: "120px",
				show: true,
			},
			{
				columnLabel: this.translocoService.selectTranslate("tooth_area", {}, "opd"),
				valueFieldPath: ["tooth_area"],
				fieldId: "tooth_area",
				minWidth: "120px",
				show: true,
			},
			{
				columnLabel: this.translocoService.selectTranslate("Diagnosis", {}, "opd"),
				valueFieldPath: ["Diagnosis"],
				fieldId: "diagnosis",
				minWidth: "120px",
				show: true,
			},
			{
				columnLabel: this.translocoService.selectTranslate("last_update", {}, "opd"),
				valueFieldPath: ["updated_at"],
				fieldId: "last_update",
				minWidth: "120px",
				show: true,
			},
			{
				columnLabel: of(""),
				valueFieldPath: null,
				fieldId: "action",
				width: "100px",
				class: "align-middle",
				pinned: "right",
				fixed: true,
				show: true,
        clickable: false,
        disabled: true
			}
		] as ITableColumn<DentalFavoritesViewModal>[];
	}

	public formatToothArea(row: DentalFavoritesViewModal): Array<IChipSet> {
		const toothDataList = row.dental_treatment?.map(item => item.tooth_and_areas);
		if (toothDataList) {
			const toothChipSet = toothDataList?.map(item => {
				const surfaceNo = item.map((item: any) => item.area.map((item:any) => item.surface_no))
				const areaNo = item.map((item: any) => item.name);
				return {
					id: `${areaNo.toString()} : ${surfaceNo.toString()}`,
					value: `${areaNo.toString()} : ${surfaceNo.toString()}`
				};
			});

			return toothChipSet;
		} else {
			return [];
		}
	}

	public formateDentalTreatment(row: DentalFavoritesViewModal): string {
		const dentalTreatmentName = row.dental_treatment.map(item => {
			return item.service_id?.item_name_english;
		});
		if (dentalTreatmentName.length > 0) {
			return dentalTreatmentName.toString();
		}
		return "";
	}

	public formateDiagnoses(row: DentalFavoritesViewModal): string {
		const dentalTreatmentName = row.dental_treatment.map(item => {
			return (
				item.service_id?.diagnosis_obj?.map(
					row => `${row.medical_code_parent_obj.code_name} : ${row.medical_code_child_obj.english_name}`
				) ?? []
			);
		});
		if (dentalTreatmentName.length > 0) {
			return dentalTreatmentName.toString();
		}
		return "";
	}

	public tableRowClicked(data: DentalFavoritesViewModal[]) {
		this.selectedDentalFavorites = data;
	}

  public actionClicked(createFavorites:string){
    const emittingData = {
      selectedDentalFavorites: this.selectedDentalFavorites,
      type: createFavorites
    }
    this.matDialogRef.close(emittingData);
  }

  public unFavoritesClicked(data:DentalFavoritesViewModal){
    const params = {
      id: data.id
    }
      this.opdWrapperService.unDentalFavorites(params as any).subscribe({
        next: response => {
          const successMessage = this.translocoService.translate(
            "removed_from_favorites",
            {favorite: data.favorite_name},
            "opd"
          );
          this.selectedDentalFavorites.length = 0;
          this.utilityService.showSnackBarCloseLabel(successMessage);
          this.getFavoritesList();
        }
      })
  }

  public editClicked(row:DentalFavoritesViewModal){
      const emittingData = {
        type: "edit",
        data: row
      }
      this.matDialogRef.close(emittingData);
  }
}
