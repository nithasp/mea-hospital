import { AfterViewInit, ChangeDetectorRef, Component, EventEmitter, Input, OnInit } from "@angular/core";
import { MatDialog } from "@angular/material/dialog";
import { PageEvent } from "@angular/material/paginator";
import { Sort } from "@angular/material/sort";
import { ActivatedRoute } from "@angular/router";
import { TranslocoService } from "@jsverse/transloco";
import { BaseComponent } from "@shared/components/base/base.component";
import { ConfirmCancelOrderDialogComponent } from "@shared/components/feature/confirm-cancel-order-dialog/confirm-cancel-order-dialog.component";
import { DATE_PAYLOAD_FORMAT, DAYJS_DATE_FORMAT } from "@shared/constants/date-time";
import { DEFAULT_DIALOG_WIDTH, DEFAULT_PAGE_SIZE, TABLE_LOAD_DELAY } from "@shared/constants/utility";
import { BillingModuleEnum } from "@shared/enums/billing-module.enum";
import { OrderTypeEnum } from "@shared/enums/ipd-order-sheet.enm";
import { formatLocalDateTime, getCurrentLocalDateTime, parseDate } from "@shared/functions";
import { ICommonFiltersV2 } from "@shared/models/interfaces/base/IFiltersV2";
import { IPlacedOrderSheetFilter } from "@shared/models/interfaces/filters/IPatientOrderFilter";
import { PatientOrderCancelPayload } from "@shared/models/payload/patient-order-cancel.payload";
import { IPDDoctorPatientListViewModel } from "@shared/models/view/ipd-doctor-patient-list.view";
import { PatientOrderViewModel } from "@shared/models/view/patient-order.view";
import { VisitViewModel } from "@shared/models/view/visit.view";
import { UtilityService } from "@shared/services/global-services/base/utility.service";
import { IPDRequestStateService } from "@shared/services/local-services/state/ipd-request-state.service";
import { PatientOrderWrapperService } from "@shared/services/local-services/wrapper/patient-order-wrapper.service";
import { ITableColumn } from "@ui/tables/generic-table/model/generic-table.model";
import { filter, finalize, Observable, Subscription, switchMap, tap } from "rxjs";

@Component({
	selector: "app-placed-orders-sheet",
	templateUrl: "./placed-orders-sheet.component.html",
	styleUrls: ["./placed-orders-sheet.component.scss"]
})
export class PlacedOrdersSheetComponent extends BaseComponent implements OnInit, AfterViewInit {
	@Input() orderPlacedEvent: EventEmitter<void>;
	@Input() isViewMode: boolean = false;
	public admissionStartDate: string;
	public opd_visit_uuid: string;
	protected currentDate: string = getCurrentLocalDateTime(DATE_PAYLOAD_FORMAT);
	public placedOrdersList: PatientOrderViewModel[] = [];
	public placedOrdersListOpd: PatientOrderViewModel[] = [];
	public columns: ITableColumn<PatientOrderViewModel>[] = [];
	public isLoading: boolean = false;
	public totalItems: number = 0;
	public orderTypeEnum = OrderTypeEnum;
	@Input() currentIpdVisit: VisitViewModel = {} as any;
	public isEdit: boolean = false;
	public editData: { patchData: any; event: any; admission_id: any; orderId: any };
	public typeToEdit: string;
	private orderSubscription: Subscription;
	public orderNames: string[] = ["nutrition", "medication", "lab", "procedure", "radiology", "supply", "customs"];

	public pageConfig: Partial<IPlacedOrderSheetFilter> = {
		page_no: 1,
		page_size: DEFAULT_PAGE_SIZE
	};

	protected readonly module: BillingModuleEnum = this._activatedRoute.snapshot.data["module"] ?? null;
	protected readonly BillingModuleEnum = BillingModuleEnum;

	private OpdplacedOrdersFilter: ICommonFiltersV2 | any = {
		search_in: "lab,radiology,supply,service,medication,nutrition,custom",
		search_text: "",
		order_item_status: "confirmed"
	};

	constructor(
		private _ipdRequestStateService: IPDRequestStateService,
		private patientOrderWrapperService: PatientOrderWrapperService,
		private translocoService: TranslocoService,
		private utilityService: UtilityService,
		private _cdr: ChangeDetectorRef,
		private _activatedRoute: ActivatedRoute,
		private _matDialog: MatDialog,
	) {
		super();
	}

	ngOnInit(): void {
		this.setDefaultFilterConfig();
		this.admissionStartDate = parseDate(
			this._ipdRequestStateService.currentIPDAdmission?.start_date as string,
			DAYJS_DATE_FORMAT,
			DATE_PAYLOAD_FORMAT
		);
		this.opd_visit_uuid = this._ipdRequestStateService.currentIPDAdmission?.visit_uuid as string;
		if (this.orderPlacedEvent) {
			this.orderPlacedEvent.pipe(this.pickUntil()).subscribe(() => {
				this.loadPlacedOrders();
			});
		}

		switch (this._activatedRoute.snapshot.data["source_module"]) {
			case "lab-report":
				this.orderNames = ["lab"];
				this.OpdplacedOrdersFilter.search_in = "lab";
				break;

			case "radiology-report":
				this.orderNames = ["radiology"];
				this.OpdplacedOrdersFilter.search_in = "radiology";
				break;

			default:
				break;
		}
	}

	ngAfterViewInit(): void {
		this.loadPlacedOrders();
		setTimeout(() => {
			this.setTableConfig();
		}, TABLE_LOAD_DELAY);
	}

	get currentIPDVisitDetails(): VisitViewModel {
		return this._ipdRequestStateService.currentIPDVisit as VisitViewModel;
	}

	get currentIPDAdmissionDetails(): IPDDoctorPatientListViewModel {
		return this._ipdRequestStateService.currentIPDAdmission as IPDDoctorPatientListViewModel;
	}

	public handleDateChange(event: any) {
		this.pageConfig.date = {
			type: "exact",
			date: formatLocalDateTime(event?.date ?? "", "DD-MM-YYYY")
		};

		this.loadPlacedOrders();
	}

	get pageNumber(): number {
		return (this.pageConfig.page_no as number) || 1;
	}

	public pageChanged(data: PageEvent) {
		this.setFilterPageV2(this.pageConfig, data);
		this.loadPlacedOrders();
	}

	public sortChanged(data: Sort) {
		this.setSortFieldsV2(this.pageConfig, data);
		this.loadPlacedOrders();
	}

	private setDefaultFilterConfig() {
		this.pageConfig.admission_number = this.currentIPDAdmissionDetails.id;
		this.pageConfig.patient_uuid = this.currentIPDAdmissionDetails.patient_uuid;
		this.pageConfig.doctor_uuid = this.currentIPDAdmissionDetails.doctor_uuid;
		this.setDefaultPageV2(this.pageConfig);
	}

	private setTableConfig() {
		this.columns = [
			{
				columnLabel: this.translocoService.selectTranslate("order_date", {}, "ipd"),
				valueFieldPath: null,
				fieldId: "orderDateTime"
				//sortable: true
			},
			{
				columnLabel: this.translocoService.selectTranslate("one_day", {}, "ipd"),
				valueFieldPath: null,
				fieldId: "oneDay"
			},
			{
				columnLabel: this.translocoService.selectTranslate("continue", {}, "ipd"),
				valueFieldPath: null,
				fieldId: "continue"
			},
			{
				columnLabel: this.translocoService.selectTranslate("doctor", {}, "ipd"),
				valueFieldPath: null,
				fieldId: "doctor"
			}
		];
	}

	private loadPlacedOrders() {
		this.orderSubscription?.unsubscribe();
		this.isLoading = true;
		this.orderSubscription = this.patientOrderWrapperService
			.getPlacedPatientOrdersSheet(this.pageConfig)
			.pipe(
				this.pickFirstOrUntil(),
				finalize(() => (this.isLoading = false))
			)
			.subscribe({
				next: res => {
					this.placedOrdersList = [];
					this.placedOrdersList = res?.content ?? [];
					this.placedOrdersList = this.removeObjectsWithEmptyArrays(this.placedOrdersList, this.orderNames);
					this.totalItems = res?.total_elements ?? 0;
					this.placedOrdersList.forEach(order => {
						for (let orderName of this.orderNames) {
							let orderArray = order[orderName as keyof PatientOrderViewModel] as any[];

							if (orderArray && orderArray.length > 0) {
								let firstElementOrder = orderArray[0];

								if (firstElementOrder.on_behalf?.person_detail_id_ulid?.person_full_name) {
									order.onbehalf_doctor = firstElementOrder.on_behalf?.person_detail_id_ulid?.person_full_name;
									break;
								}
							}
						}
					});

					this._cdr.detectChanges();
					if (this.opd_visit_uuid) this.fetchPlacedOrdersForOpd();
				},
				error: err => this.utilityService.displayErrorSnackbarWithMessage(err.error.data)
			});
	}

	public removeObjectsWithEmptyArrays(data: any, keys: any) {
		return data.filter((item: any) => {
			return !keys.every((key: any) => Array.isArray(item[key]) && item[key].length === 0);
		});
	}

	public handleDeleteOrder(event: { orderId: number; type: string }) {
		this._confirmCancel()
			.pipe(
				tap(() => {
					this.isLoading = true;
				}),
				switchMap(res => {
					const payload: PatientOrderCancelPayload = new PatientOrderCancelPayload(
						event.type as any,
						event.orderId,
						res
					);
					return this.patientOrderWrapperService.deletePatientOrderById(payload);
				}),
				finalize(() => (this.isLoading = false)),
				this.pickFirstOrUntil()
			)
			.subscribe({
				next: res => {
					const msg = res.data.toString();
					this.utilityService.showSnackBarCloseLabel(msg);
					this.loadPlacedOrders();
				},
				error: err => this.utilityService.displayErrorSnackbarWithMessage(err.error.data)
			});
	}

	public handleEditOrder(event: any, type: string) {
		let dataForPatch = {
			patient_id: Number(this.currentIpdVisit?.patientId),
			patient_uuid: this.currentIpdVisit?.patientIdUlid,
			doctor_id: Number(this.currentIpdVisit?.doctor?.id),
			doctor_uuid: this.currentIpdVisit?.doctor?.idUlid,
			visit_id: this.currentIpdVisit?.visitId,
			visit_uuid: this.currentIpdVisit?.visitIdUlid,
			station_name: this.currentIpdVisit?.stationTypeValue,
			station_uuid: this.currentIpdVisit?.stationTypeId,
			hospital_uuid: this.currentIpdVisit?.institutionId,
			organization_uuid: this.currentIpdVisit?.organizationIdUlid,
			department_uuid: this.currentIpdVisit?.deptIdUlid,
			patient_type: this.currentIpdVisit?.visitOriginValue
		};
		this.editData = {
			patchData: dataForPatch,
			event: event.row,
			admission_id: this.currentIPDAdmissionDetails.id,
			orderId: event?.orderId
		};
		this.typeToEdit = type;
		this.isEdit = true;
	}

	public handleContinueOffMode(event: { type: string; orderId: number; isOff?: number }) {
		const payload = {
			type: event.type,
			order_item_id: event.orderId ?? null,
			is_off: event.isOff === 0 ? 1 : event.isOff
		};
		this.patientOrderWrapperService
			.handleContinueOffMode(payload)
			.pipe(this.pickFirstOrUntil())
			.subscribe({
				next: () => {
					this.loadPlacedOrders();
				},
				error: err => this.utilityService.displayErrorSnackbarWithMessage(err.error.data)
			});
	}

	public editMode(event: any) {
		this.isEdit = false;
	}

	private fetchPlacedOrdersForOpd() {
		this.isLoading = true;
		this.placedOrdersListOpd = [];

		this.patientOrderWrapperService
			.getPlacedPatientOrders(this.opd_visit_uuid, this.OpdplacedOrdersFilter)
			.pipe(this.pickFirstOrUntil())
			.subscribe({
				next: res => {
					if (res) {
						this.placedOrdersListOpd = res.content ?? [];
						this.placedOrdersListOpd = this.removeObjectsWithEmptyArrays(this.placedOrdersListOpd, [
							"nutrition",
							"medication",
							"lab",
							"procedure",
							"radiology",
							"supply"
						]);
						//this.placedOrdersListOpd = this.placedOrdersListOpd.filter(obj => obj?.is_admission_order === 1);
						//*ngIf="item.order_item_status === confirmed"
						if (this.placedOrdersListOpd.length > 0) {
							try {
								this.placedOrdersListOpd.forEach(element => {
									element.radiology = this.addOpdTag(element.radiology);
									element.lab = this.addOpdTag(element.lab);
									element.medication = this.addOpdTag(element.medication);
									element.procedure = this.addOpdTag(element.procedure);
									element.supply = this.addOpdTag(element.supply);
									element.nutrition = this.addOpdTag(element.nutrition);
									element.customs = this.addOpdTag(element.customs);
								});
								this.placedOrdersList = [...this.placedOrdersList, ...this.placedOrdersListOpd];
								this.isLoading = false;
								this._cdr.detectChanges();
							} catch (error) {
								console.error(error);
							}
						}
						this._cdr.detectChanges();
					}
				},
				error: err => {
					console.error(err);
					this.isLoading = false;
				}
			});
	}

	private addOpdTag(ordersList: any[]) {
		return ordersList.map(obj => {
			return { ...obj, isOpd: true };
		});
	}

	private _confirmCancel(): Observable<string> {
		return this._matDialog
			.open<ConfirmCancelOrderDialogComponent, void, string | undefined>(ConfirmCancelOrderDialogComponent, {
				autoFocus: false,
				width: DEFAULT_DIALOG_WIDTH
			})
			.afterClosed()
			.pipe(filter(Boolean));
	}
}
