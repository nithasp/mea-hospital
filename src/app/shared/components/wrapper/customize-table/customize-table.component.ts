import { noop, Observable, of, Subscription, switchMap, tap } from "rxjs";

import { CommonModule } from "@angular/common";
import { Component, EventEmitter, Input, OnChanges, OnInit, Output, SimpleChanges, TemplateRef } from "@angular/core";
import { ThemePalette } from "@angular/material/core";
import { PageEvent } from "@angular/material/paginator";
import { Sort } from "@angular/material/sort";
import { TranslocoModule } from "@jsverse/transloco";
import { BaseComponent } from "@shared/components/base/base.component";
import { MasterDataEnum } from "@shared/enums/master-data.enum";
import { UserPreferenceEnum } from "@shared/enums/user-preference.enum";
import { getUTCEndOfDay, getUTCStartOfDay } from "@shared/functions/date.functions";
import { IPageableData } from "@shared/models/interfaces/base/IBase";
import { ICommonFilters } from "@shared/models/interfaces/base/IFilters";
import { UserPreferencePayload } from "@shared/models/payload/user-preference.payload";
import { AppUserViewModel } from "@shared/models/view/app-user.view";
import { AppointmentViewModel } from "@shared/models/view/appointment.view";
import { PatientViewModel } from "@shared/models/view/patient.view";
import { PreferenceViewModel, UserPreferencesViewModel } from "@shared/models/view/user-preferences.view";
import { UtilityService } from "@shared/services/global-services/base/utility.service";
import { AuthenticationService } from "@shared/services/global-services/http/authentication.service";
import { MasterDataService } from "@shared/services/global-services/http/master-data.service";
import { NoteAlertHttpService } from "@shared/services/local-services/http/note-alert-http.service";
import { UserPreferenceHttpService } from "@shared/services/local-services/http/user-preference-http.service";
import { CompanyWrapperService } from "@shared/services/local-services/wrapper/company-wrapper.service";
import { NoteAlertWrapperService } from "@shared/services/local-services/wrapper/note-alert-wrapper.service";
import { UserPreferenceWrapperService } from "@shared/services/local-services/wrapper/user-preference-wrapper.service";
import { GenericTableModule } from "@ui/tables/generic-table/generic-table.module";
import {
	GridButtonType,
	ITableCellTemplate,
	ITableColumn,
	ITableColumnPinOption,
	ITableRowClassFormatter,
	ITableRowSelectionFormatter
} from "@ui/tables/generic-table/model/generic-table.model";

@Component({
	selector: "app-customize-table",
	templateUrl: "./customize-table.component.html",
	styleUrls: ["./customize-table.component.scss"],
	standalone: true,
	imports: [CommonModule, GenericTableModule, TranslocoModule],
	providers: [UserPreferenceWrapperService, UserPreferenceHttpService, NoteAlertWrapperService, NoteAlertHttpService]
})
export class CustomizeTableComponent extends BaseComponent implements OnInit, OnChanges {
	@Input() cellTemplate!: TemplateRef<any> | ITableCellTemplate;
	@Input() rowSelectionFormatter: ITableRowSelectionFormatter = {};
	@Input() noResultTemplate!: TemplateRef<any>;
	@Input() getAlertNoteCount = false;
	@Input() pageIndex: number | undefined = 0;
	// columns initially has original table config but updates according to user input
	@Input() columns: ITableColumn<any>[] = [];
	@Input() isMultiSelectable = true;
	@Input() isRowSelectable = false;
	@Input() rowSelectionComparatorFn: (o1: any, o2: any) => boolean;
	@Input() isFilterEmpty: boolean = true;
	@Input() triggerObs: boolean;
	// tableConfig is used to keep track of original configuration of columns
	@Input() tableConfig: ITableColumn<any>[];
	@Input() userPreferenceEnum: UserPreferenceEnum;
	@Input() data: any[];
	@Input() rowSelected: any[] = [];
	@Input() hasSelectedRows = false;
	@Input() elementId: string = "";
	@Input() data$: (orgId?: string | undefined) => Observable<IPageableData<any>>;
	@Input() count$: (orgId?: string | undefined) => Observable<number>;
	@Input() columnHideable = false;
	@Input() showToolbar = false;
	@Input() toolbarType: "toolbar" | "inline" = "inline";
	@Input() toolbarTitle = "";
	@Input() toolbarTemplate!: TemplateRef<any>;
	@Input() columnHideableChecked: "show" | "hide" = "show";
	@Input() columnSortable = true;
	@Input() columnPinnable = true;
	@Input() columnPinOptions: ITableColumnPinOption[] = [];
	@Input() showColumnMenuHeader = false;
	@Input() columnMenuHeaderText = "Columns Header";
	@Input() columnMenuHeaderTemplate!: TemplateRef<any>;
	@Input() headerTemplateCloseIcon!: string;
	@Input() headerTemplateCloseIconColor!: ThemePalette;
	@Input() showColumnMenuFooter = false;
	@Input() columnMenuFooterText = "Columns Footer";
	@Input() columnMenuFooterTemplate!: TemplateRef<any>;
	@Input() showColumnMenuButton = true;
	@Input() columnMenuButtonText = "";
	@Input() columnMenuButtonType: GridButtonType = "stroked";
	@Input() columnMenuButtonClass = "";
	@Input() columnMenuButtonIcon = "";
	@Input() columnMenuButtonColor: ThemePalette = "primary";
	@Input() columnChangeType: "change" | "submit" = "change";
	@Input() rowClassFormatter?: ITableRowClassFormatter;
	@Input() isAsyncData: boolean = true;
  @Input() emptyBlockTitle: string;
	totalItems$: Observable<number>;
	@Input() totalItems: number = 0;
	@Input() isLoading: boolean = true;
	// displayColumns is used to display final output after all process is done
	displayColumns: ITableColumn<any>[] = [];

	@Output() pageChanged = new EventEmitter<PageEvent>();
	@Output() rowSelectionChanged = new EventEmitter<any[]>();
	@Output() sortChanged = new EventEmitter<Sort>();
	@Output() responseReceived = new EventEmitter<any[]>();
	@Output() updatedColumn = new EventEmitter<ITableColumn<any>[]>();
	@Output() rowCellClicked = new EventEmitter<any>();

	userData: AppUserViewModel = {} as AppUserViewModel;
	preferenceModelTypeId: number;
	organizationId: string;
	preferenceData: PreferenceViewModel[] = [];
	userPreferenceData: UserPreferencesViewModel = {} as UserPreferencesViewModel;

	columnSubscription: Subscription;

	constructor(
		private authenticationService: AuthenticationService,
		private masterDataService: MasterDataService,
		private utilityService: UtilityService,
		private userPreferenceWrapperService: UserPreferenceWrapperService,
		private companyWrapperService: CompanyWrapperService,
		private noteAlertWrapperService: NoteAlertWrapperService
	) {
		super();
	}

	ngOnInit(): void {
		this.getCompanyDetails();
	}

	ngOnChanges(changes: SimpleChanges) {
		if (changes && changes["triggerObs"] && this.organizationId) {
			this.getData();
		}
	}

	private getCompanyDetails() {
		this.companyWrapperService
			.getFirstCompanyDetails()
			.pipe(this.pickFirstOrUntil())
			.subscribe({
				next: data => {
					if (!data.idUlid) return;
					this.organizationId = data.idUlid;
					this.getData();
				},
				error: err => this.utilityService.displayErrorSnackbar(err)
			});
	}

	getListingData() {
		this.data = [];
		this.unsubscribeSubscriptionList();
    if(!this.isAsyncData){
      this.isLoading = false;
    } else{

      this.totalItems$ = this.count$(this.organizationId as string).pipe(tap(count => (this.totalItems = count)));
      this.subscriptionList = this.data$(this.organizationId as string)
        .pipe(
          this.pickFirstOrUntil(),
          switchMap(response => {
            this.data = response?.items;
            this.responseReceived.emit(this.data);
            if (!this.getAlertNoteCount || !response?.items.length) return of(null);
            const pageConfig: ICommonFilters = {
              q: {
                filters: {
                  patientIdUlids: this.data.map(item => item.idUlid) as string[],
                  showInactiveNotes: false,
                  validityStartDt: getUTCStartOfDay(),
                  validityEndDt: getUTCEndOfDay()
                }
              }
            };
            return this.noteAlertWrapperService.patientsNoteCount(pageConfig);
          })
        )
        .pipe(
          tap({
            subscribe: () => (this.isLoading = true),
            finalize: () => (this.isLoading = false)
          })
        )
        .subscribe({
          next: response => {
            if (!response || !Array.isArray(response) || !response.length) return;
            response.forEach(item => {
              const patientList: AppointmentViewModel[] | PatientViewModel[] = this.data.filter(
                patient => patient.idUlid === item.patientIdUlid
              );
              if (patientList.length) patientList.forEach(patient => (patient.alertNoteCount = item.noteCount));
            });
          },
          error: err => this.utilityService.displayErrorSnackbar(err)
        });
    }
	}

	getData() {
		if (this.columnSubscription) {
			this.columnSubscription.unsubscribe();
		}
		this.columnSubscription = this.masterDataService
			.getMasterTypes(MasterDataEnum.USER_PREFERENCES)
			.pipe(
				this.pickFirstOrUntil(),
				switchMap(response => {
					const item = response.items.find(item => item.label === this.userPreferenceEnum);
					this.preferenceModelTypeId = item?.idInt as number;
					return this.authenticationService.currentUser$.pipe(this.pickFirstOrUntil());
				}),
				switchMap(userData => {
					if (Object.keys(userData).length) {
						this.userData = userData;
					}
					if (!this.preferenceModelTypeId) {
						return of(null);
					}
					return this.userPreferenceWrapperService
						.getUserPreference(this.userData.idUlid, this.preferenceModelTypeId as number)
						.pipe(this.pickFirstOrUntil());
				})
			)
			.subscribe({
				next: response => {
					if (response) {
						this.userPreferenceData = response;
						this.columns = this.tableConfig.map(col => {
							const matchingPreference = response.preferences.find(
								preferences => col.fieldId === preferences.fieldTitle
							);
							if (matchingPreference) {
								col.show = matchingPreference.isChecked;
								col.hide = !matchingPreference.isChecked;
								col.sortingIndexNumber = matchingPreference.sortingIndex || 0;
							}
							return col;
						});
						this.columns = this.columns.sort(
							(a, b) => (a.sortingIndexNumber as number) - (b.sortingIndexNumber as number)
						);
					} else {
						this.columns = this.tableConfig;
					}
					this.displayColumns = [...this.columns];
					this.updatedColumn.emit(this.displayColumns);
					this.getListingData();
				},
				error: err => {
					this.displayColumns = this.tableConfig;
					this.getListingData();
					this.utilityService.displayErrorSnackbar(err);
				}
			});
	}

	setUserPreference() {
		if (!this.userData.idUlid && !this.preferenceModelTypeId) {
			return;
		}
		const payload: UserPreferencePayload = {} as UserPreferencePayload;
		payload.idInt = this.userPreferenceData.idInt;
		payload.userIdUlid = this.userData.idUlid;
		payload.preferences = JSON.stringify(this.preferenceData);
		this.userPreferenceWrapperService
			.setUserPreference(this.userData.idUlid, this.preferenceModelTypeId as number, payload)
			.pipe(this.pickUntil())
			.subscribe({
				next: () => noop()
			});
	}

	onColumnChange(column: ITableColumn<any>[]) {
		this.preferenceData = [];
		column.forEach((cols, index) => {
			this.preferenceData.push({
				fieldTitle: cols.fieldId,
				isChecked: cols.show,
				sortingIndex: index
			});
		});
		this.setUserPreference();
	}

	onRowCellClicked(row: any) {
		this.rowCellClicked.emit(row);
	}
}
