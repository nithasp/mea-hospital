import { AfterViewInit, ChangeDetectorRef, Component, OnInit } from '@angular/core';
import { BaseComponent } from '@shared/components/base/base.component';
import { DEFAULT_PAGE_SIZE } from '@shared/constants/utility';
import { IBedFilters } from '@shared/models/interfaces/filters/IBedFilters';
import { IBtnCheckboxFilterConfig, IFilterConfig, IFilterData, IFilterGroupSelectSearchConfig } from "@shared/models/interfaces/computed/IFilter";
import { ListingTileEnum } from '@shared/enums/listing-tile.enum';
import { FormControl } from '@angular/forms';
import { StatusEnum } from '@ui/shared-resources/enum/status.enum';
import { TRANSLOCO_SCOPE, TranslocoService } from "@jsverse/transloco";
import { ICommonFiltersV2 } from '@shared/models/interfaces/base/IFiltersV2';
import { hasFilterDataInSessionStorage } from "@shared/functions/filter.functions";
import { FilterEnum } from '@shared/enums/filter.enum';
import {
	avatarInitials,
	getDefaultErrorHandlerConfig,
	removeEmptyOrNullFromObject
} from "@shared/functions/utility.functions";
import { WardSetupWrapperService } from '@shared/services/local-services/wrapper/ward-setup-wrapper.service';
import { UtilityService } from '@shared/services/global-services/base/utility.service';
import { finalize } from 'rxjs';
import { WardSetupBedViewModel } from '@shared/models/view/ward-setup-bed.view';
import { HospitalWrapperService } from '@shared/services/local-services/wrapper/hospital-wrapper.service';
import { ICommonFilters } from '@shared/models/interfaces/base/IFilters';
import { SharedWrapperService } from '@shared/services/global-services/wrapper/shared-wrapper.service';
import { EnumTypesApiEnum } from '@shared/enums/enum-types-api.enum';
import { IChipSet } from '@ui/chips/chips.interfaces';
import { BedOccupancyEnum } from '@shared/enums/admit-request.enum';

@Component({
  selector: 'app-bed-list-banner',
  templateUrl: './bed-list-banner.component.html',
  styleUrls: ['./bed-list-banner.component.scss']
})
export class BedListBannerComponent extends BaseComponent implements OnInit, AfterViewInit {
  // public errorHandlerConfig = getDefaultErrorHandlerConfig(ErrorHandlerEnum.BED_OVERVIEW);
  public pageConfig: any = {
		page_no: 1,
		page_size: DEFAULT_PAGE_SIZE
	};
	public filterConfig: Array<IFilterConfig> = [];
	public sessionFilterData: IFilterData;
	public isFilterEmpty: boolean = true;
	public listingTileEnum = ListingTileEnum;
	public isFilterOpen: boolean = false;
	public resetBtnFilter = { value: false };
	public roomTypeFilterConfig: IBtnCheckboxFilterConfig;
	statusEnum = StatusEnum;
  public totalItems: number;
  public pageNumber: number;
  public bedList: WardSetupBedViewModel[] = [];
	selectedHospitalControl = new FormControl();
	public bedStatusEnum = BedOccupancyEnum;
	public catalogChips: IChipSet[] |any = [];
	public selectedStatus = new Set();

  constructor(
		private translocoService: TranslocoService,
		private wardSetupServices: WardSetupWrapperService,
		private utilityService: UtilityService,
		private hospitalWrapperService: HospitalWrapperService,
    private sharedWrapperService: SharedWrapperService,
    private _cdr: ChangeDetectorRef,
	) {
		super();
	}

  ngOnInit() {
    this.initAutoCompleteAPI();
		this.checkForPreviousFilters();
		this.getEnumData();
	}

  ngAfterViewInit() {
		setTimeout(() => {
			this.setFilterConfig();
		}, 750);
	}


  public initAutoCompleteAPI() {
		const payload: ICommonFiltersV2 = {};

		// this.sharedWrapperService.getEnumType({ enum_type: EnumTypesApiEnum.ROOM_TYPE }).subscribe((rooms: any) => {
		// 	this.roomTypeFilterConfig = {
		// 		buttonText$: this.translocoService.selectTranslate("room_type", {}, "admissionCenter"),
		// 		items: rooms,
		// 		showAvatarOnValue: false,
		// 		label$: this.translocoService.selectTranslate("room_type", {}, "admissionCenter")
		// 	};
		// });

    this.sharedWrapperService.getRoomType({}).pipe(this.pickFirstOrUntil()).subscribe((rooms: any) => {
      this.roomTypeFilterConfig = {
				buttonText$: this.translocoService.selectTranslate("room_type", {}, "admissionCenter"),
				items: rooms?.content ?? rooms ?? [],
				showAvatarOnValue: false,
				label$: this.translocoService.selectTranslate("room_type", {}, "admissionCenter")
			};
    });
	}

  public checkForPreviousFilters() {
		const filterData = hasFilterDataInSessionStorage(this.listingTileEnum.BED_OVERVIEW);
		if (filterData && filterData.data) {
			this.sessionFilterData = filterData.data;
			this.isFilterEmpty = filterData.isFilterEmpty;
		} else {
		  this.wardSetupServices.bedListFilterSubject$.next(this.pageConfig);
		}
	}

  // public toggleTypeFilter() {
	// 	this.isFilterOpen = !this.isFilterOpen;
	// }

  public setFilterConfig() {
		this.filterConfig = [
      {
				name: FilterEnum.GROUP_SELECT_SEARCH1,
				type: "group_select_search",
				config: {
					inputType: "text",
					isMultiple: true,
					hasPlaceholder: true,
					showCheckbox: true,
					items: [
						{
							id: "bed_no",
							displayValue$: this.translocoService.selectTranslate("bed_no", {}, "admissionCenter"),
							value: "bed_no"
						},
						{
							id: "room_number",
							displayValue$: this.translocoService.selectTranslate("room_no", {}, "admissionCenter"),
							value: "room_number"
						},
						{
							id: "patient_id",
							displayValue$: this.translocoService.selectTranslate("patient_id", {}, "admissionCenter"),
							value: "patient_id"
						},
						{
							id: "patient_name",
							displayValue$: this.translocoService.selectTranslate("patient_name", {}, "admissionCenter"),
							value: "patient_name"
						}
					],
					changeType: "change"
				} as IFilterGroupSelectSearchConfig,
				isGroupControl: true
			}
		];
	}

  public handleFilters(filterData: IFilterData) {
		this.handlePageOnFiltersChangeV2(this.pageConfig);
		this.formatFilterParams(filterData);
		this.wardSetupServices.bedListFilterSubject$.next(this.pageConfig);
	}

  public clearTypeFilter(callAPI = true) {
		this.isFilterOpen = false;
	}

  public pageFilterReset(filterData: IFilterData) {

		this.resetBtnFilter = { value: true };
		delete this.pageConfig.search_in;
		delete this.pageConfig.search_text;
		delete this.pageConfig.hospital_uuid;
		delete this.pageConfig.room_types;
		delete this.pageConfig.status;
    this.pageConfig.page_no = 1;
    this.selectedHospitalControl.reset();
    this.getEnumData();
	}

  public roomTypeFilterEmit(event: Array<number>) {

    this.pageConfig.page_no = 1;
		if (event.length) {
			this.pageConfig.room_types = event;
		} else {
			delete this.pageConfig.room_types;
		}
		this.wardSetupServices.bedListFilterSubject$.next(this.pageConfig);
	}

  public hospitalsDropdownApi = (pageConfig: ICommonFilters, search: string) => {
    pageConfig.q.filters = {
      status: true
    }
		return this.hospitalWrapperService.getAllHospitalsForAutoComplete(pageConfig);
	};

  public hospitalSelectedChanges(data: any) {

		data ? this.pageConfig.hospital_uuid = data.id : delete this.pageConfig.hospital_uuid;
    this.pageConfig.page_no = 1;
		this.wardSetupServices.bedListFilterSubject$.next(this.pageConfig);
	}

  // protected roomTypeListApi = () => {
	// 	return this.sharedWrapperService.getEnumType({ enum_type: EnumTypesApiEnum.ROOM_TYPE });
	// };
  protected roomTypeListApi = (filter: ICommonFiltersV2) => {
		return this.sharedWrapperService
			.getRoomType({
				...filter,
        is_active: 1
			})
			.pipe(
				finalize(() => {
					this._cdr.markForCheck();
				})
			);
	};

  private formatFilterParams(filterData: IFilterData) {
		this.pageConfig.search_in = filterData.groupSelectSearch1?.searchText
			? filterData.groupSelectSearch1?.selectedItemIds?.toString()
			: "";
		this.pageConfig.search_text = filterData.groupSelectSearch1?.searchText?.toString();
		return removeEmptyOrNullFromObject(this.pageConfig);
	}

	public getEnumData() {
		this.sharedWrapperService.getEnumType({ enum_type: EnumTypesApiEnum.BED_OCCUPANCY })
		  .pipe(
			this.pickFirstOrUntil(),
		  )
		  .subscribe({
        next: res => {
          const updatedStatus = res.map(item => {
            if (item.value === this.bedStatusEnum.VACANT) {
              return { ...item, status: "neutral" };
            } 
            
            else if (item.value === this.bedStatusEnum.OCCUPIED){
              return { ...item, status: "neutral" };
            }

            else if (item.value === this.bedStatusEnum.HOLD){
              return { ...item, status: "neutral" };
            }

            else if (item.value === this.bedStatusEnum.DISCHARGE_PROCESS){
              return { ...item, status: "neutral" };
            }
            
            else {
              return item;
            }
          });
          this.catalogChips = updatedStatus;		
        }
		  });
		}


	public selectingStatus(data:any){
		if (this.selectedStatus.has(data.id)) {
			this.selectedStatus.delete(data.id);
			this.updateStatusOnSelecting(data,'reset')

		} else {
			this.selectedStatus.add(data.id);
			this.updateStatusOnSelecting(data,'add')
			
		}

		let forStatus:Array<any> = [...this.selectedStatus]
		this.pageConfig.status = forStatus;
    
		if(forStatus.length === 0) {
      delete this.pageConfig.status;
    }
		this.wardSetupServices.bedListFilterSubject$.next(this.pageConfig);
	}

	updateStatusOnSelecting(data: any, mode: string) {
		if (mode === "reset") {
      this.catalogChips.forEach((res: any) => {
				if (res.id === data.id) res.status = "neutral";
			});
		}
		else {
      this.catalogChips.forEach((res: any) => {
				if (data.value === this.bedStatusEnum.VACANT && res.value === this.bedStatusEnum.VACANT) {
					res.status = "primary";
					return;
				};
				if (data.value === this.bedStatusEnum.OCCUPIED && res.value === this.bedStatusEnum.OCCUPIED) {
					res.status = "danger";
					return;
				};
				if (data.value === this.bedStatusEnum.HOLD && res.value === this.bedStatusEnum.HOLD) {
					res.status = "purple";
					return;
				};
				if (data.value === this.bedStatusEnum.DISCHARGE_PROCESS && res.value === this.bedStatusEnum.DISCHARGE_PROCESS) {
					res.status = "cyan";
					return;
				};
			});
		}
	}

}
