import { finalize, Subscription } from "rxjs";

import { Component, OnDestroy, OnInit, ViewChild } from "@angular/core";
import { FormBuilder } from "@angular/forms";
import { MatDialog } from "@angular/material/dialog";
import { ActivatedRoute } from "@angular/router";
import { BaseComponent } from "@shared/components/base/base.component";
import { DEFAULT_DIALOG_WIDTH, MODAL_WIDTH, MODAL_WIDTH_SM, TABLE_LOAD_DELAY } from "@shared/constants/utility";
import { OpdVisitStatusEnum } from "@shared/enums/appointment-status.enum";
import { OpdStaffType } from "@shared/enums/opd-staff.type";
import { formatDate, formatLocalDateTime, getCurrentLocalDateTime } from "@shared/functions/date.functions";
import { DentalTreatmentFormModel } from "@shared/models/forms/dental-treatment.form";
import { IDentalFiltersV2 } from "@shared/models/interfaces/base/IFiltersV2";
import { IFilterData } from "@shared/models/interfaces/computed/IFilter";
import { IFiltersComboConfig } from "@shared/models/interfaces/computed/IFiltersCombo";
import { DentalTreatmentPayload } from "@shared/models/payload/dental-treatment.payload";
import { DentalFavoritesViewModal } from "@shared/models/view/dental-favorites.view";
import { DentalTreatmentViewModel } from "@shared/models/view/dental-treatment.view";
import { VisitViewModel } from "@shared/models/view/visit.view";
import { UtilityService } from "@shared/services/global-services/base/utility.service";
import { OpdWrapperService } from "@shared/services/local-services/wrapper/opd-wrapper.service";

import { DentalTreatmentListComponent } from "./dental-treatment-list/dental-treatment-list.component";
import { FavoritesListModalComponent } from "./favorites-list-modal/favorites-list-modal.component";
import { NewFavoritesModalComponent } from "./new-favorites-modal/new-favorites-modal.component";
import { ReOrderTreatmentComponent } from "./re-order-treatment/re-order-treatment.component";
import { DentalTreamentFilterComboHelper } from "./dental-treatment-filter.helpers";
import { FavoriteOrdersComponent } from "./favorite-orders/favorite-orders.component";
import { OPDRequestStateService } from "@shared/services/local-services/state/opd-request-state.service";

@Component({
	selector: "app-dental-treatment",
	templateUrl: "./dental-treatment.component.html",
	styleUrls: ["./dental-treatment.component.scss"]
})
export class DentalTreatmentComponent extends BaseComponent implements OnInit, OnDestroy {
	@ViewChild("dentalTreatmentList") dentalTreatmentListComponent: DentalTreatmentListComponent;
	@ViewChild("favoritesOrder") favoritesOrder: FavoriteOrdersComponent;
	public isLoading: boolean = false;
	public isSaving: boolean = false;
	public isCompleteVisitLoading: boolean = false;
	public opdVisitStatusEnum = OpdVisitStatusEnum;
	public opdStaffTypeEnum = OpdStaffType;
	public currentStaffType: string = OpdStaffType.NURSE;
	public dentalTreatmentOrdersList: DentalTreatmentViewModel[] = [];
	public isListVisible: boolean = false;
	public isFavoritePopoverOpen: boolean = false;
	public isFormArrayUpdated: boolean = false;
	public patientId: string;
	public resetBtnFilter = { value: false };
	public filtersComboList: IFiltersComboConfig[] = [];
	public activeFilter: IFiltersComboConfig = {} as any;
	public totalItems: number;
	private dentalSearchSubscription: Subscription;
	public currentPatientVisit: VisitViewModel;

	public pageConfig: IDentalFiltersV2 = {
		page_no: 1,
		page_size: 50,
		sort_as: "asc",
		sort_on: "updated_at"
	};
	public editFavoritesInfo: DentalFavoritesViewModal | null;
	public isViewOnly: boolean = false;
  public isFavoriteOrReOrder: boolean = false;

	constructor(
		private opdWrapperService: OpdWrapperService,
		private utilityService: UtilityService,
		public fb: FormBuilder,
		private matDialog: MatDialog,
		private route: ActivatedRoute,
		private filterComboHelper: DentalTreamentFilterComboHelper,
		private opdRequestStateService: OPDRequestStateService,
		private activatedRoute: ActivatedRoute
	) {
		super();
	}

	ngOnInit() {
		this.patientId = this.route.snapshot.params["patientId"];
		this.isViewOnly = this.activatedRoute.snapshot.data["isViewOnly"];

		this.opdRequestStateService._currentOPDVisit$.pipe(this.pickUntil()).subscribe(res => {
      if (res?.isBillPaid) this.isViewOnly = true;
			if (res) this.currentPatientVisit = res;
			this.getAllDentalTreatments();
		});

		this.setComboFilterConfig();
		document.documentElement.style.setProperty("--popover-height", "450px");
	}

	public getAllDentalTreatments() {
		this.isLoading = true;

		this.pageConfig.patient_uuid = this.currentPatientVisit.patientIdUlid;

		this.dentalSearchSubscription = this.opdWrapperService
			.getAllDentalTreatment(this.pageConfig)
			.pipe(
				this.pickFirstOrUntil(),
				finalize(() => (this.isLoading = false))
			)
			.subscribe({
				next: response => {
					this.dentalTreatmentOrdersList = response.content ?? [];
					this.totalItems = response.total_elements ?? 0;
          this.isFavoriteOrReOrder = false;
					if (this.dentalTreatmentOrdersList.length > 0) {
						this.isListVisible = true;
						this.dentalTreatmentListComponent?.setFormInitialValue();
					}
				},
				error: err => this.utilityService.displayErrorSnackbarWithMessage(err.error.data)
			});
	}

	public onSaveAll() {
		if (this.dentalTreatmentListComponent?.rowsData?.invalid) {
			this.dentalTreatmentListComponent?.rowsData.markAllAsTouched();
			this.utilityService.scrollToError();
			return;
		}

		this.isSaving = true;

		this.opdWrapperService
			.saveAllDentalTreatment(
				DentalTreatmentPayload.mapFromFormModel(
					this.dentalTreatmentListComponent?.formValues as DentalTreatmentFormModel[],
					this.currentPatientVisit.visitId,
					this.currentPatientVisit.visitIdUlid
				)
			)
			.pipe(
				this.pickFirstOrUntil(),
				finalize(() => (this.isSaving = false))
			)
			.subscribe({
				next: res => {
					const successMessage = res.data;
					this.utilityService.showSnackBarCloseLabel(successMessage);
					this.getAllDentalTreatments();
				},
				error: err => this.utilityService.displayErrorSnackbarWithMessage(err.error.data)
			});
	}

	public addNewRecord() {
		this.isListVisible = true;
		setTimeout(() => {
			this.dentalTreatmentListComponent?.addRow();
			this.dentalTreatmentListComponent?.setFormInitialValue();
		}, TABLE_LOAD_DELAY);
	}

	public onReAddTreatment() {
		this.matDialog
			.open(ReOrderTreatmentComponent, {
				autoFocus: false,
				width: DEFAULT_DIALOG_WIDTH,
				data: {
					patientId: this.patientId,
					visitDetail: this.currentPatientVisit
				}
			})
			.afterClosed()
			.pipe(this.pickFirstOrUntil())
			.subscribe({
				next: rowsData => {
					if (rowsData.length) {
						let resData = rowsData.map((treatment: any) => {
							delete treatment.id;
							delete treatment.start_time;
							delete treatment.end_time;
							delete treatment.duration;
							delete treatment.status_id;
							delete treatment.billing_status_id;
							delete treatment.timer_status;
							treatment.visit_id = this.currentPatientVisit.visitId;
							treatment.visit_uuid = this.currentPatientVisit.visitIdUlid;
							if (!treatment.service_start_date) {
								treatment.service_start_date = formatDate(getCurrentLocalDateTime(), "DD-MM-YYYY");
							}
							treatment.patient_id = Number(this.currentPatientVisit?.patientId);
							(treatment.patient_uuid = this.currentPatientVisit?.patientIdUlid),
								(treatment.patient_name = this.currentPatientVisit?.patientFullName),
								(treatment.visit_id = this.currentPatientVisit?.visitId),
								(treatment.visit_uuid = this.currentPatientVisit?.visitIdUlid),
								(treatment.hospital_uuid = this.currentPatientVisit?.institutionId),
								(treatment.doctor_organization_id = this.currentPatientVisit?.organizationIdUlid),
								(treatment.department_uuid = this.currentPatientVisit?.deptIdUlid),
								(treatment.visit_start_date = this.currentPatientVisit?.startDateTime.split(" ")[0]);
							return treatment;
						});
						this.dentalTreatmentOrdersList = resData;
            this.isFavoriteOrReOrder= true;
					}
				}
			});
	}

	showFavorites() {
		this.isFavoritePopoverOpen = true;
	}

	createNewFavorite() {
		this.matDialog
			.open(NewFavoritesModalComponent, {
				maxHeight: "100vh",
				width: MODAL_WIDTH_SM,
				autoFocus: false,
				data: {
					editData: this.editFavoritesInfo
				}
			})

			.afterClosed()
			.subscribe(res => {
				this.editFavoritesInfo = null;
				this.favoritesOrder.catalogChips.length = 0;
				this.favoritesOrder.getFavoritesList(true);
				if (res.newFavoritesCreated) {
					this.openFavoritesList();
				} else if (res.backToFavorites) {
					this.isFavoritePopoverOpen = true;
				}
			});
	}

	openFavoritesList() {
		this.matDialog
			.open(FavoritesListModalComponent, {
				maxHeight: "100vh",
				width: MODAL_WIDTH,
				autoFocus: false
			})
			.afterClosed()
			.subscribe(res => {
				if (res) {
					if (res.type === "createFavorites") {
						this.createNewFavorite();
					} else if (res.type === "favoritesSelected") {
						this.isListVisible = false;
            const favDentalOrders: DentalTreatmentViewModel[] = [];
						res.selectedDentalFavorites.map((rowData: any) => {
							let resData: DentalTreatmentViewModel[] = rowData.dental_treatment.map((treatment: any) => {
								delete treatment.id;
								delete treatment.start_time;
								delete treatment.end_time;
								delete treatment.duration;
								delete treatment.status_id;
								delete treatment.billing_status_id;
								delete treatment.timer_status;
								treatment.visit_id = this.currentPatientVisit.visitId;
								treatment.visit_uuid = this.currentPatientVisit.visitIdUlid;
								if (!treatment.service_start_date) {
									treatment.service_start_date = formatDate(getCurrentLocalDateTime(), "DD-MM-YYYY");
								}
								treatment.patient_id = Number(this.currentPatientVisit?.patientId);
								treatment.patient_uuid = this.currentPatientVisit?.patientIdUlid;
								(treatment.patient_name = this.currentPatientVisit?.patientFullName),
									(treatment.visit_id = this.currentPatientVisit?.visitId),
									(treatment.visit_uuid = this.currentPatientVisit?.visitIdUlid),
									(treatment.hospital_uuid = this.currentPatientVisit?.institutionId),
									(treatment.doctor_organization_id = this.currentPatientVisit?.organizationIdUlid),
									(treatment.department_uuid = this.currentPatientVisit?.deptIdUlid),
									(treatment.visit_start_date = this.currentPatientVisit?.startDateTime.split(" ")[0]);
								return treatment;
							});

              favDentalOrders.push(...resData);
						});
            this.dentalTreatmentOrdersList = favDentalOrders;
            this.isFavoriteOrReOrder = true;
						this.isFavoritePopoverOpen = false;
						this.isListVisible = true;
					} else if (res.type === "edit") {
						this.editFavoritesInfo = res.data;
						this.createNewFavorite();
					}
				}
				this.favoritesOrder.catalogChips.length = 0;
				this.favoritesOrder.getFavoritesList(true);
			});
	}

	editFavoritesFromOrders(data: DentalFavoritesViewModal | null) {
		this.editFavoritesInfo = data;
		this.createNewFavorite();
	}
	public pageFilterReset(filterData: IFilterData) {
		this.resetBtnFilter = { value: true };
		const defaultKeys = {
			page_no: this.pageConfig.page_no,
			page_size: this.pageConfig.page_size,
			sort_as: this.pageConfig.sort_as,
			sort_on: this.pageConfig.sort_on
		};
		this.pageConfig = defaultKeys;
	}

	public setComboFilterConfig() {
		this.filtersComboList = [this.filterComboHelper.DateFilter, this.filterComboHelper.statusFilter];
	}

	public handleComboFilters(filtersData: any) {
		this.formatComboFilterParams(filtersData);
	}

	private formatComboFilterParams(filtersData: any) {
		if (filtersData.start_date?.selectedItemId == "dateRange") {
			this.pageConfig.create_date = {
				type: "range",
				date_from: filtersData.start_date?.selectedDateRange
					? formatLocalDateTime(filtersData.start_date?.selectedDateRange?.begin, "DD-MM-YYYY")
					: "",
				date_to: filtersData.start_date?.selectedDateRange?.end
					? formatLocalDateTime(filtersData.start_date?.selectedDateRange?.end, "DD-MM-YYYY")
					: ""
			};
		} else {
			delete this.pageConfig.create_date;
		}
		if (filtersData.status) {
			const checkedIds = filtersData.status.filter((item: any) => item.checked).map((item: any) => item.value);
			this.pageConfig.status = checkedIds;
		}

		if (Array.isArray(this.pageConfig?.status) && !this.pageConfig?.status?.length) delete this.pageConfig.status;

		this.dentalTreatmentListComponent?.rowsData?.clear();
		this.getAllDentalTreatments();
	}

	public topFavoritesClicked(data: any) {
		let resData = data.dental_treatment.map((treatment: any) => {
			delete treatment.id;
			delete treatment.start_time;
			delete treatment.end_time;
			delete treatment.duration;
			delete treatment.status_id;
			delete treatment.billing_status_id;
			delete treatment.timer_status;
			treatment.visit_id = this.currentPatientVisit.visitId;
			treatment.visit_uuid = this.currentPatientVisit.visitIdUlid;
			if (!treatment.service_start_date) {
				treatment.service_start_date = formatDate(getCurrentLocalDateTime(), "DD-MM-YYYY");
			}
			treatment.visit_id = this.currentPatientVisit.visitId;
			treatment.visit_uuid = this.currentPatientVisit.visitIdUlid;
			treatment.patient_id = Number(this.currentPatientVisit?.patientId);
			treatment.patient_uuid = this.currentPatientVisit?.patientIdUlid;
			(treatment.patient_name = this.currentPatientVisit?.patientFullName),
				(treatment.visit_id = this.currentPatientVisit?.visitId),
				(treatment.visit_uuid = this.currentPatientVisit?.visitIdUlid),
				(treatment.hospital_uuid = this.currentPatientVisit?.institutionId),
				(treatment.doctor_organization_id = this.currentPatientVisit?.organizationIdUlid),
				(treatment.department_uuid = this.currentPatientVisit?.deptIdUlid),
				(treatment.visit_start_date = this.currentPatientVisit?.startDateTime.split(" ")[0]);
			return treatment;
		});
		this.dentalTreatmentOrdersList = resData;
    this.isFavoriteOrReOrder= true;
		this.isFavoritePopoverOpen = false;
	}
	closeFavorites() {
		this.isFavoritePopoverOpen = false;
	}

	override ngOnDestroy(): void {
		document.documentElement.style.setProperty("--popover-height", "450px");
	}
}
