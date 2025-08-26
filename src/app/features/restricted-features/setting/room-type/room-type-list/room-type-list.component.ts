import { Component, OnInit, TemplateRef, ViewChild } from '@angular/core';
import { BaseComponent } from "@shared/components/base/base.component";
import { TRANSLOCO_SCOPE,TranslocoService } from "@jsverse/transloco";
import { UtilityService } from "@shared/services/global-services/base/utility.service";
import { SnackbarService } from "@ui/snackbar/snackbar.service";
import { AutocompleteService } from "@shared/services/global-services/base/autocomplete.service";
import { MatDialog } from "@angular/material/dialog";
import { getDefaultErrorHandlerConfig, removeEmptyOrNullFromObject } from "@shared/functions/utility.functions";
import { ErrorHandlerEnum } from "@shared/enums/error-handler.enum";
import { StatusEnum } from "@ui/shared-resources/enum/status.enum";
import { IFilterConfig, IFilterData, IFilterGroupSelectSearchConfig } from "@shared/models/interfaces/computed/IFilter";
import { DEFAULT_PAGE_SIZE, MODAL_WIDTH_SM, TABLE_LOAD_DELAY } from '@shared/constants/utility';
import { IRoomTypeFilter } from '@shared/models/interfaces/filters/IRoomTypeFilter';
import { ListingTileEnum } from '@shared/enums/listing-tile.enum';
import { hasFilterDataInSessionStorage } from "@shared/functions/filter.functions";
import { FilterEnum } from "@shared/enums/filter.enum";
import { PageEvent } from '@angular/material/paginator';
import { Sort } from '@angular/material/sort';
import { ITableColumn } from '@ui/tables/generic-table/model/generic-table.model';
import { IncomeTypeViewModal } from '@shared/models/view/income-type.view';
import { finalize, of } from 'rxjs';
import { EnumTypesApiEnum } from '@shared/enums/enum-types-api.enum';
import { SharedWrapperService } from '@shared/services/global-services/wrapper/shared-wrapper.service';
import { AutoCompleteOption } from '@ui/shared-resources/class/auto-complete.class';
import { AuthenticationService } from '@shared/services/global-services/http/authentication.service';
import { MAIN_MENUS_KEYS, SUB_MENU_KEYS } from '@shared/constants/menu-routes';
import { AddRoomTypeComponent } from '../add-room-type/add-room-type.component';
import { ViewRoomTypeComponent } from '../view-room-type/view-room-type.component';
import { RoomTypeViewModal } from '../../core/models/views/roomType.view';
import { RoomTypeWrapperService } from '../../core/services/wrapper/room-type-wrapper.service';
import { FormControl } from '@angular/forms';

@Component({
  selector: 'app-room-type-list',
  templateUrl: './room-type-list.component.html',
  styleUrls: ['./room-type-list.component.scss'],
  providers: [{ provide: TRANSLOCO_SCOPE, useValue: "setting" }]
})
export class RoomTypeListComponent extends BaseComponent implements OnInit {
  @ViewChild("statusTemplate") statusTemplate!: TemplateRef<any>;
	@ViewChild("viewActionTemplate") viewActionTemplate!: TemplateRef<any>;
	@ViewChild("menuActionTemplate") menuActionTemplate!: TemplateRef<any>;
  @ViewChild("viewRoomTypeComponent") viewRoomTypeComponent: ViewRoomTypeComponent;

  public statusEnum = StatusEnum;
  public sessionFilterData: IFilterData;
  public filterConfig: Array<IFilterConfig> = [];
  public isFilterOpen: boolean = false;
	public selectedType: number[] = [];
  public pageConfig: IRoomTypeFilter = {
    page_no: 1,
    page_size: DEFAULT_PAGE_SIZE,
  };
  public isFilterEmpty: boolean = true;
  public listingTileEnum = ListingTileEnum;
  public columns: ITableColumn<RoomTypeViewModal>[] = [];
  public roomTypeListData: RoomTypeViewModal[] = [];
  public isLoading = true;
  public totalItems: number = 0;
  public enumTypeOption: AutoCompleteOption<any>[] = [];
  public hasWriteAccess = false;
  public showIsActive = new FormControl<boolean>(false);

  constructor(
		private utilityService: UtilityService,
		private translocoService: TranslocoService,
		private snackbarService: SnackbarService,
		private autoCompleteService: AutocompleteService,
		private matDialog: MatDialog,
    private roomTypeWrapperService: RoomTypeWrapperService,
    private sharedWrapperService: SharedWrapperService,
    private authenticationService: AuthenticationService,
	) {
		super();
	}


  errorHandlerConfig = getDefaultErrorHandlerConfig(ErrorHandlerEnum.HOLIDAY_LIST);

  public clearTypeFilter(callAPI = true) {
		this.isFilterOpen = false;
		this.selectedType = [];
		delete this.pageConfig.type;
		callAPI ? this.loadRoomTypeList() : "";
	}

  public toggleTypeFilter() {
		this.isFilterOpen = !this.isFilterOpen;
	}

  public pageChanged(data: PageEvent) {
		this.setFilterPageV2(this.pageConfig, data);
		this.loadRoomTypeList();
	}

	public sortChanged(data: Sort) {
		this.setSortFieldsV2(this.pageConfig, data);
		this.loadRoomTypeList();
	}

  get pageNumber(): number {
		return (this.pageConfig.page_no as number) || 1;
	}

  public isShowActiveList() {
		if (this.showIsActive.value) {
			this.pageConfig.is_active = 1;
		} else {
			delete this.pageConfig.is_active;
		}
		this.loadRoomTypeList();
	}

  ngAfterViewInit() {
		setTimeout(() => {
			this.setFilterConfig();
      this.setTableConfig();
      this.loadRoomTypeList();
		}, TABLE_LOAD_DELAY);
	}

  ngOnInit() {    
    this.getEnumData();
		this.setDefaultPageV2(this.pageConfig);
		this.checkPermissions();
	}

  public checkPermissions() {
		this.hasWriteAccess = this.authenticationService.hasWriteAccess(
			SUB_MENU_KEYS[MAIN_MENUS_KEYS.setting].ROOM_TYPE as string
		);
	}

  private getEnumData() {
		let filters: any = {
			enum_type: EnumTypesApiEnum.ROOM_TYPE
		};

		this.sharedWrapperService
			.getEnumType(filters)
			.pipe(
				this.pickFirstOrUntil(),
				finalize(() => (this.isLoading = false))
			)
			.subscribe({
				next: response => {
					this.enumTypeOption = response;
				},
				error: err => this.utilityService.displayErrorSnackbarWithMessage(err.error.data)
			});
	}

  public loadRoomTypeList() {
		this.isLoading = true;
		this.roomTypeWrapperService
			.getRoomTypeList(this.pageConfig)
			.pipe(
				this.pickFirstOrUntil(),
				finalize(() => (this.isLoading = false))
			)
			.subscribe({
				next: response => {
          console.log(response);
					this.roomTypeListData = response.content ?? [];
					this.totalItems = response.total_elements ?? 0;
				},
				error: err => this.utilityService.displayErrorSnackbarWithMessage(err.error.data)
			});
	}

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
							id: "room_type",
							displayValue$: this.translocoService.selectTranslate("room_type", {}, "setting"),
							value: "room_type"
						},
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
    this.loadRoomTypeList();
  }

  private formatFilterParams(filterData: IFilterData) {
		this.pageConfig.search_in = filterData.groupSelectSearch1?.searchText
			? filterData.groupSelectSearch1?.selectedItemIds?.toString()
			: "";
		this.pageConfig.search_text = filterData.groupSelectSearch1?.searchText?.toString();
		return removeEmptyOrNullFromObject(this.pageConfig);
	}

  public checkForPreviousFilters() {
		const filterData = hasFilterDataInSessionStorage(this.listingTileEnum.ROOM_TYPE);    
		if (filterData && filterData.data) {
			this.sessionFilterData = filterData.data;
			this.isFilterEmpty = filterData.isFilterEmpty;
		} else {
			this.loadRoomTypeList();
		}
	}

  private setTableConfig() {
		this.columns = [
      {
				columnLabel: of("#"),
				valueFieldPath: null,
				fieldId: "index",
				width: "3%",
				type: "sequence"
			},
      {
				columnLabel: this.translocoService.selectTranslate("room_type", {}, "setting"),
				valueFieldPath: ["room_type"],
				fieldId: "room_type",
				width: "6%",
				maxWidth: 200,
				sortable: true
			},
			{
				columnLabel: this.translocoService.selectTranslate("status", {}, "setting"),
				valueFieldPath: ["is_active"],
				fieldId: "is_active",
				cellTemplate: this.statusTemplate,
				width: "8%"
			},
			{
				columnLabel: this.translocoService.selectTranslate("action", {}, "setting"),
				valueFieldPath: null,
				fieldId: "action",
				width: "8%",
				cellTemplate: this.viewActionTemplate,
				class: "align-middle"
			},
			{
				columnLabel: of(" "),
				valueFieldPath: null,
				fieldId: "menuAction",
				width: "6%",
				cellTemplate: this.menuActionTemplate,
				pinned: "right"
			}
		];
	}

  public onViewActionClick(type: RoomTypeViewModal) {
    
    this.roomTypeWrapperService.getRoomTypeById(type.id).pipe(
      this.pickFirstOrUntil(),
      finalize(() => (this.isLoading = false))
    ).subscribe({
      next: response => {
        this.viewRoomTypeComponent.viewModalData = { ...response };
        this.viewRoomTypeComponent.showEdit = true;
        this.viewRoomTypeComponent.showDelete = false;
        this.viewRoomTypeComponent.toggleDrawer();
      },
      error: err => this.utilityService.displayErrorSnackbarWithMessage(err.error.data)
    });
  }

  public openRoomTypeModal(isEdit: boolean = false, id: number | null = null) {
    this.matDialog
    .open(AddRoomTypeComponent, {
      maxHeight: "100vh",
      width: MODAL_WIDTH_SM,
      autoFocus: false,
      panelClass: "room-type-panel",
      data: {
        isEditMode: isEdit,
        id: id
      }
    })
    .afterClosed()
    .subscribe(result => {
      if (result) {
        this.loadRoomTypeList();
      }
    });
  }

  public roomTypeViewActionEvent(event: { actionType: string; viewModalData: RoomTypeViewModal }) {
		this.viewRoomTypeComponent.toggleDrawer();
		if (event.actionType == "edit") {
			this.openRoomTypeModal(true, event.viewModalData.id);
		}
	}
}
