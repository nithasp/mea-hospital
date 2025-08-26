import { finalize } from "rxjs";

import { Component, EventEmitter, OnInit, Output } from "@angular/core";
import { TRANSLOCO_SCOPE, TranslocoService } from "@jsverse/transloco";
import { BaseComponent } from "@shared/components/base/base.component";
import { DEFAULT_PAGE_SIZE } from "@shared/constants/utility";
import { LanguageEnum, TranslationLanguageEnum } from "@shared/enums/translation-language.enum";
import { getLocalStorageItem, getUTCEndOfDay, getUTCStartOfDay } from "@shared/functions";
import { ICommonFilters } from "@shared/models/interfaces/base/IFilters";
import { AppointmentWrapperService } from "@shared/services/local-services/wrapper/appointment-wrapper.service";
import { PatientWrapperService } from "@shared/services/local-services/wrapper/patient-wrapper.service";

import { KIOSK_ROUTES } from "../kiosk-main/kiosk-main.component";

@Component({
	selector: "app-guide-slip-patient",
	templateUrl: "./guide-slip-patient.component.html",
	styleUrls: ["./guide-slip-patient.component.scss"],
	providers: [{ provide: TRANSLOCO_SCOPE, useValue: "registration" }]
})
export class GuideSlipPatientComponent extends BaseComponent implements OnInit {
	languageEnum = LanguageEnum;
	currentSelectedLang = LanguageEnum.ENGLISH;
	isLoading = false;
	parentAppointmentId: string;
	appointment: any = {};
	patientData: any;

	_pageConfig: ICommonFilters = {
		q: {
			filters: {},
			searches: {},
			pageSize: DEFAULT_PAGE_SIZE
		},
		page: 1
	};

	constructor(
		private _appointmentWrapperService: AppointmentWrapperService,
		public translocoService: TranslocoService,
		private _patientWrapperService: PatientWrapperService
	) {
		super();
	}

	// eslint-disable-next-line @angular-eslint/no-empty-lifecycle-method
	ngOnInit() {
		const patientIdUlid = getLocalStorageItem("patientIdUlid") as string;
		this.getPatientDetails(patientIdUlid);
		this.parentAppointmentId = getLocalStorageItem("parentAppointmentId") as string;
	}

	get payorTypes() {
		return this.patientData?.paymentTypeChips?.map((chip: { value: string }) => chip.value)?.join(", ");
	}

	get planNames() {
		return this.patientData?.paymentPlanChips?.map((chip: { value: string }) => chip.value)?.join(", ");
	}

	getAppointmentInfo(patientIdUlid: string) {
		this.isLoading = true;
		this._pageConfig.q.filters = {
			fromVisitDatetime: getUTCStartOfDay(),
			toVisitDatetime: getUTCEndOfDay()
		};
		this._appointmentWrapperService
			.getPatientAppointment(patientIdUlid, this._pageConfig)
			.pipe(
				this.pickFirstOrUntil(),
				finalize(() => (this.isLoading = false))
			)
			.subscribe({
				next: response => {
					response.map((item: any) => {
						console.log("item", item);
						if (item.visitNumber) {
							this.appointment.patientId = item.patientId;
							this.appointment.visitNumber = item.visitNumber;
							this.appointment.fullName = [
								`${item.patientData.personTitle.label || ""}${item.patientData.firstName || ""}`,
								`${item.patientData.lastName || ""}`
							].join(" ");
							this.appointment.fullNameTH = [
								`${item.patientData.personTitle.thaiLabel || ""}${item.patientData.firstName_th || ""}`,
								`${item.patientData.lastName_th || ""}`
							].join(" ");
							this.appointment.date = item.startDateTimeFormatted;
							this.appointment.station = item.nurseStationValue;
							this.appointment.paymentPlan = item.paymentPlanChips
								.map((chip: { value: string }) => chip.value)
								.join(", ");
						}
					});
				}
			});
	}

	printArea() {
		let printContents = document.getElementById("printable-area")?.innerHTML;
		let popupWin = window.open("");
		popupWin?.document.open();
		popupWin?.document.write(`
    <html>
      <head>
        <title>Print</title>
      </head>
      <body onload="window.print();window.close()">${printContents}</body>
    </html>`);
		popupWin?.document.close();
	}

	// eslint-disable-next-line @angular-eslint/no-empty-lifecycle-method
	@Output() updateRoute = new EventEmitter<unknown>();

	goPageMain() {
		this.updateRoute.emit(KIOSK_ROUTES.MAIN);
	}

	protected readonly TranslationLanguageEnum = TranslationLanguageEnum;

	getPatientDetails(patientIdUlid: string) {
		this._patientWrapperService
			.getPatient(patientIdUlid)
			.pipe(
				this.pickFirstOrUntil(),
				finalize(() => (this.isLoading = false))
			)
			.subscribe({
				next: response => {
					this.patientData = response;
					this.getAppointmentInfo(patientIdUlid);
				}
			});
	}
}
