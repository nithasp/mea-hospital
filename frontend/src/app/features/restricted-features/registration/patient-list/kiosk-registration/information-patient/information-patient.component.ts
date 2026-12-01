import { filter, finalize } from "rxjs";
import moment from "moment";

import { Component, EventEmitter, OnInit, Output } from "@angular/core";
import { TRANSLOCO_SCOPE, TranslocoService } from "@jsverse/transloco";
import { BaseComponent } from "@shared/components/base/base.component";
import { DEFAULT_PAGE_SIZE } from "@shared/constants/utility";
import { LanguageEnum, TranslationLanguageEnum } from "@shared/enums/translation-language.enum";
import {
	getCurrentInstitution,
	getLocalStorageItem,
	getUTCEndOfDay,
	getUTCStartOfDay,
	setLocalStorageItem
} from "@shared/functions";
import { ICommonFilters } from "@shared/models/interfaces/base/IFilters";
import { UtilityService } from "@shared/services/global-services/base/utility.service";
import { CompanyStateService } from "@shared/services/global-services/state/company-state.service";
import { SharedWrapperService } from "@shared/services/global-services/wrapper/shared-wrapper.service";
import { AppointmentWrapperService } from "@shared/services/local-services/wrapper/appointment-wrapper.service";
import { PatientWrapperService } from "@shared/services/local-services/wrapper/patient-wrapper.service";

import { KIOSK_ROUTES } from "../kiosk-main/kiosk-main.component";

@Component({
	selector: "app-information-patient",
	templateUrl: "./information-patient.component.html",
	styleUrls: ["./information-patient.component.scss"],
	providers: [{ provide: TRANSLOCO_SCOPE, useValue: "registration" }]
})
export class InformationPatientComponent extends BaseComponent implements OnInit {
	languageEnum = LanguageEnum;
	currentSelectedLang = LanguageEnum.ENGLISH;
	data: any = {};
	appointment: any = {};
	appointments: any = [];
	appointmentList: any = [];
	isNull = false;

	organizationId: string;
	public isLoading: boolean;
	pageConfig: ICommonFilters = {
		q: {
			filters: {
				msoHospitalIdUlid: getCurrentInstitution()
			},
			searches: {},
			orSearches: {},
			pageSize: DEFAULT_PAGE_SIZE
		},
		page: 1
	};

	_pageConfig: ICommonFilters = {
		q: {
			filters: {},
			searches: {},
			pageSize: DEFAULT_PAGE_SIZE
		},
		page: 1
	};
	@Output() updateRoute = new EventEmitter<unknown>();

	constructor(
		private patientWrapperService: PatientWrapperService,
		private companyStateService: CompanyStateService,
		private _appointmentWrapperService: AppointmentWrapperService,
		private utilityService: UtilityService,
		public translocoService: TranslocoService,
		private _sharedWrapperService: SharedWrapperService
	) {
		super();
	}

	ngOnInit() {
		const currentUrl = JSON.parse(getLocalStorageItem("NNID") as string);
		const patientId = getLocalStorageItem("patientId") as string;

		if (currentUrl) {
			this.pageConfig.q = {
				filters: {
					citizenId: currentUrl.NID_Number
				},
				pageSize: 15
			};
		}

		if (patientId) {
			this.pageConfig.q = {
				filters: {
					id: patientId
				},
				pageSize: 15
			};
		}

		this.setCompanyId();
		this.getPatientList();
		// this._getEnum()
		// this.getSeverity()
	}

	getPatientList() {
		this.isLoading = true;
		this.patientWrapperService
			.getAllPatients(this.organizationId as string, this.pageConfig)
			.pipe(this.pickFirstOrUntil())
			.subscribe({
				next: response => {
					if (response.items.length > 0) {
						const patient = response.items[0];
						this.data.id = patient.patientId;
						this.data.uuid = patient.idUlid;
						this.data.fullName = patient.patientFullNameEN;
						this.data.fullNameTH = patient.patientFullNameTH;
						this.data.title = patient.title;
						this.data.firstName = patient.firstName;
						this.data.lastName = patient.lastName;
						this.data.paymentPlan = patient.paymentPlanChips.map((item: any) => item.value).join(", ");
						this.data.paymentMethods = patient.patientPaymentMethods;

						this.getAppointmentInfo();
					} else {
						this.goPageNotfound();
					}
				},
				error: err => this.goPageInformation()
			});
	}

	getAppointmentInfo() {
		this.isLoading = true;
		this._pageConfig.q.filters = {
			fromApptDatetime: getUTCStartOfDay(),
			toApptDatetime: getUTCEndOfDay()
		};

		this._appointmentWrapperService
			.getPatientAppointment(this.data.uuid, this._pageConfig)
			.pipe(
				this.pickFirstOrUntil(),
				finalize(() => (this.isLoading = false))
			)
			.subscribe({
				next: response => {
					if (response.length > 0) {
						this.appointment = response[0];
						response.map((item: any) => {
							this.appointmentList.push(item);
						});

						console.log("appointmentList", this.appointmentList);
					} else {
						this.isNull = true;
						this.goPageNotfound();
					}
				}
			});
	}

	protected onConfirmAppointment(data: any): void {
		const method = this.data.paymentMethods.map((item: any) => {
			item.isActive = true;
			item.paymentMethod = item.paymentTypeId;
			item.parentPpmIdUlid = item.idUlid;
			item.idUlid = null;

			const mode = item?.selfPayPaymentModes?.map((item2: any) => {
				item2.paymentMode = item2.paymentModeId;
				item2.id = item2.idUlid;
				return item2;
			});

			item.selfPayModes = mode;
			return item;
		});

		const payload = {
			items: [
				{
					appointmentIdUlid: data.appointmentIdUlid,
					appointmentId: data.parentAppointmentId,
					isCheckedIn: false,
					orgPatientBillingCodeIdUlid: null,
					masPatientBillingCodeId: null,
					isTriage: false,
					isConceal: false,
					arrivedBy: data.arrivedById || null,
					appointmentType: data.appointmentTypeId,
					msoIdUlid: data.msoIdUlid,
					deptIdUlid: data.deptIdUlid,
					examineDoctorIdUlid: data.doctor?.idUlid || null,
					treatingNurseStationIdUlid: data.nurseStationId,
					scheduledStartDatetime: data.startDateTime,
					scheduledEndDatetime: data.endDateTime,
					startDatetime: moment().format(),
					visitType: 684,
					severity: 372,
					note: null,
					paymentData: method,
					appointmentDocuments: {
						items: [],
						deletedItems: []
					}
				}
			],
			metaData: {
				timezone: "Asia/Bangkok"
			}
		};

		this._appointmentWrapperService
			.createVisit(data.idUlid, payload as any)
			.pipe(
				this.pickFirstOrUntil(),
				finalize(() => {
					this.isLoading = false;
				})
			)
			.subscribe({
				next: res => {
					const message = this.translocoService.translate("appointment_update_successfully", {}, "kiosk");
					this.utilityService.showSnackBarCloseLabel(message);

					this.goGuideSlip(this.data.uuid, data.parentAppointmentId);
				},
				error: err => this.utilityService.displayErrorSnackbarWithMessage(err.error.data)
			});
	}

	public goGuideSlip(patientUUID: string, appointmentID: string) {
		setLocalStorageItem("patientIdUlid", patientUUID);
		setLocalStorageItem("parentAppointmentId", appointmentID);

		this.updateRoute.emit(KIOSK_ROUTES.GUILD_SLIP);
	}

	private setCompanyId() {
		this.companyStateService.company$
			.pipe(
				filter((company: any) => !!company),
				this.pickFirstOrUntil()
			)
			.subscribe({
				next: (response: { idUlid: string }) => {
					this.organizationId = response?.idUlid as string;
				}
			});
	}

	goPageMain() {
		this.updateRoute.emit(KIOSK_ROUTES.MAIN);
	}

	goPageInformation() {
		this.updateRoute.emit(KIOSK_ROUTES.INFORMATION);
	}

	goPageNotfound() {
		this.updateRoute.emit(KIOSK_ROUTES.NOT_FOUND);
	}

	protected readonly TranslationLanguageEnum = TranslationLanguageEnum;

	// private _getEnum(): void {
	// 	this._sharedWrapperService
	// 		.getEnumType({ enum_type: EnumTypesApiEnum.VISIT_TYPE })
	// 		.pipe(this.pickFirstOrUntil())
	// 		.subscribe({
	// 			next: res => {
	// 				const visitType = res.find(element => element.value === VisitTypeEnum.VISIT_TYPE);

	//       },

	// 		});
	// }
	// private getSeverity() {
	// 	this._sharedWrapperService
	// 		.getEnumType({ enum_type: EnumTypesApiEnum.SEVERITY })
	// 		.pipe(this.pickFirstOrUntil())
	// 		.subscribe({
	// 			next: response => {
	// 				const severityId = response.filter(item => item.value === SeverityTypeEnum.Normal);
	// 			}
	// 		});
	// }
}
