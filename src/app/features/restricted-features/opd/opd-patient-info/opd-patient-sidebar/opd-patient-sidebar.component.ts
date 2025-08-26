import { filter } from "rxjs";

import { CdkDragDrop, moveItemInArray } from "@angular/cdk/drag-drop";
import { Component } from "@angular/core";
import { ActivatedRoute, NavigationEnd, Router } from "@angular/router";
import { IMainMenu } from "@shared/models/interfaces/base/IMenu";
import { BaseComponent } from "@shared/components/base/base.component";
import { OPDRequestStateService } from "@shared/services/local-services/state/opd-request-state.service";
import { OpdVisitTypeEnum } from "@shared/enums/opd-visit-type.enum";

@Component({
	selector: "app-opd-patient-sidebar",
	templateUrl: "./opd-patient-sidebar.component.html",
	styleUrls: ["./opd-patient-sidebar.component.scss"]
})
export class OpdPatientSidebarComponent extends BaseComponent {
	isViewOnly: boolean = false;
	navigationMenu: IMainMenu[] = [
		{
			label: MenuLabelEnum.VISIT_SUMMARY,
			link: "summary",
			key: "",
			hasSubMenu: false,
			subMenus: []
		},
		{
			label: MenuLabelEnum.EXAMINATION_NOTE,
			link: "examination-note",
			key: "",
			hasSubMenu: false,
			subMenus: []
		},
		{
			label: MenuLabelEnum.PATIENT_ORDER,
			link: "patient-order",
			key: "",
			hasSubMenu: false,
			subMenus: []
		},
		{
			label: MenuLabelEnum.OR_REQUEST,
			link: "or-request",
			key: "",
			hasSubMenu: false,
			subMenus: []
		},
		{
			label: MenuLabelEnum.REPORTS,
			link: "reports",
			key: "",
			hasSubMenu: false,
			subMenus: []
		},
		{
			label: MenuLabelEnum.APPOINTMENT,
			link: "patient-appointment",
			key: "",
			hasSubMenu: false,
			subMenus: []
		},
		{
			label: MenuLabelEnum.CERTIFICATE_FORMS,
			link: "certificate-forms",
			key: "",
			hasSubMenu: false,
			subMenus: []
		},
		{
			label: MenuLabelEnum.CONSULT_TRANSFER,
			link: "consult-transfer",
			key: "",
			hasSubMenu: false,
			subMenus: []
		},
		{
			label: MenuLabelEnum.ADMIT_REQUEST,
			link: "admit-request",
			key: "",
			hasSubMenu: false,
			subMenus: []
		},
		{
			label: MenuLabelEnum.DENTAL_TREATMENT,
			link: "dental-treatment",
			key: "",
			hasSubMenu: false,
			subMenus: []
		}
	];

	viewOnlyMenu: IMainMenu[] = [
		{
			label: MenuLabelEnum.VISIT_SUMMARY,
			link: "summary",
			key: "",
			hasSubMenu: false,
			subMenus: []
		},
		{
			label: MenuLabelEnum.EXAMINATION_NOTE,
			link: "examination-note",
			key: "",
			hasSubMenu: false,
			subMenus: []
		},
		{
			label: MenuLabelEnum.PATIENT_ORDER,
			link: "patient-order",
			key: "",
			hasSubMenu: false,
			subMenus: []
		},
		{
			label: MenuLabelEnum.OR_REQUEST,
			link: "or-request",
			key: "",
			hasSubMenu: false,
			subMenus: []
		},
		{
			label: MenuLabelEnum.REPORTS,
			link: "reports",
			key: "",
			hasSubMenu: false,
			subMenus: []
		},
		{
			label: MenuLabelEnum.APPOINTMENT,
			link: "patient-appointment",
			key: "",
			hasSubMenu: false,
			subMenus: []
		},
		{
			label: MenuLabelEnum.CERTIFICATE_FORMS,
			link: "certificate-forms",
			key: "",
			hasSubMenu: false,
			subMenus: []
		},
		{
			label: MenuLabelEnum.CONSULT_TRANSFER,
			link: "consult-transfer",
			key: "",
			hasSubMenu: false,
			subMenus: []
		},
		{
			label: MenuLabelEnum.ADMIT_REQUEST,
			link: "admit-request",
			key: "",
			hasSubMenu: false,
			subMenus: []
		},
		{
			label: MenuLabelEnum.DENTAL_TREATMENT,
			link: "dental-treatment",
			key: "",
			hasSubMenu: false,
			subMenus: []
		}
	];

	public currentURL: string;

	constructor(
		private router: Router,
		private activatedRoute: ActivatedRoute,
		private _opdRequestStateService: OPDRequestStateService
	) {
		super();
		this.router.events
			.pipe(
				filter((event: any) => {
					return event instanceof NavigationEnd;
				})
			)
			.subscribe((event: any) => {
				this.currentURL = event?.url?.split("/")?.pop().split("?")[0];
			});
		this.activatedRoute.params.subscribe(params => {
			const newVisitId = params["visitId"];
			if (newVisitId) {
			}
		});

		this.activatedRoute.data.subscribe(data => {
			this.isViewOnly = data["isViewOnly"];
			if (this.isViewOnly) {
				this.navigationMenu = this.viewOnlyMenu;
			}
		});

		this._opdRequestStateService._currentOPDVisit$.pipe(this.pickUntil()).subscribe(res => {
			const erMenu = this.navigationMenu.findIndex(_m => _m.label === OpdVisitTypeEnum.EMERGENCY_AND_ACCIDENT);
			const checkupMenu = this.navigationMenu.findIndex(_m => _m.label === "PE for check up");

			if (res?.visitTypeValue === OpdVisitTypeEnum.EMERGENCY_AND_ACCIDENT) {
				erMenu === -1 &&
					this.navigationMenu.splice(2, 0, {
						label: OpdVisitTypeEnum.EMERGENCY_AND_ACCIDENT,
						link: "emergency-accident",
						key: "",
						hasSubMenu: false,
						subMenus: []
					});
			} else {
				erMenu > -1 && this.navigationMenu.splice(2, 1);
			}

			if (
				res?.visitTypeValue === OpdVisitTypeEnum.CHECKUP ||
				res?.visitTypeValue === OpdVisitTypeEnum.PREVENTIVE_MEDICINE
			) {
				checkupMenu === -1 &&
					this.navigationMenu.push({
						label: "PE for check up",
						link: "checkup",
						key: "",
						hasSubMenu: false,
						subMenus: []
					});
			} else {
				checkupMenu > -1 && this.navigationMenu.pop();
			}

			if (res?.visitTypeValue === OpdVisitTypeEnum.PREVENTIVE_MEDICINE) {
				this.navigationMenu = this.navigationMenu.filter(
					element =>
						element.label === MenuLabelEnum.VISIT_SUMMARY ||
						element.label === MenuLabelEnum.EXAMINATION_NOTE ||
						element.label === MenuLabelEnum.PATIENT_ORDER ||
						element.label === MenuLabelEnum.REPORTS ||
						element.label === MenuLabelEnum.CERTIFICATE_FORMS ||
						element.label === MenuLabelEnum.PE_FOR_CHECK_UP
				);
			}
		});
	}

	updatingMenu = false;

	dropSidebarMenu(event: CdkDragDrop<string[]>) {
		moveItemInArray(this.navigationMenu, event.previousIndex, event.currentIndex);
	}
}

enum MenuLabelEnum {
	VISIT_SUMMARY = "Visit Summary",
	EXAMINATION_NOTE = "Examination Note",
	PATIENT_ORDER = "Patient Order",
	OR_REQUEST = "OR Request",
	REPORTS = "Reports",
	APPOINTMENT = "Appointment",
	CERTIFICATE_FORMS = "Certificate & Forms",
	CONSULT_TRANSFER = "Consult & Transfer",
	ADMIT_REQUEST = "Admit Request",
	DENTAL_TREATMENT = "Dental Treatment",
	EMERGENCY_ACCIDENT = "Emergency & Accident",
	PE_FOR_CHECK_UP = "PE for check up"
}
