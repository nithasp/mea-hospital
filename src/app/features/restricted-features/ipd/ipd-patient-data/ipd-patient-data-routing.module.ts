import { NgModule } from "@angular/core";
import { RouterModule, Routes } from "@angular/router";
import { FORBIDDEN_URL, MAIN_MENUS_KEYS, SUB_MENU_KEYS } from "@shared/constants/menu-routes";
import { ngxPermissionsGuard } from "ngx-permissions";
import { IpdPatientDataComponent } from "./ipd-patient-data.component";
import { ReportsComponent } from "@shared/components/feature/lab-radiology-reports/reports.component";

const routes: Routes = [
	{
		path: "",
		component: IpdPatientDataComponent,
		canActivate: [ngxPermissionsGuard],
		data: {
			permissions: {
				only: [
					SUB_MENU_KEYS[MAIN_MENUS_KEYS.ipdNurse].PATIENT_LIST,
					SUB_MENU_KEYS[MAIN_MENUS_KEYS.ipdDoctor].PATIENT_LIST,
					SUB_MENU_KEYS[MAIN_MENUS_KEYS.nurseOpd].PATIENT_LIST,
					SUB_MENU_KEYS[MAIN_MENUS_KEYS.doctorOpd].PATIENT_LIST,
					SUB_MENU_KEYS[MAIN_MENUS_KEYS.patientReview].PATIENT_LIST,
				],
				redirectTo: FORBIDDEN_URL
			}
		},
		children: [
			{
				path: "",
				pathMatch: "full",
				redirectTo: "admission-note"
			},
			{
				path: "admission-note",
				loadChildren: () => import("../admission-note/admission-note.module").then(m => m.AdmissionNoteModule),
				data: {
					preload: true
				}
			},
			{
				path: "vital-signs",
				loadChildren: () => import("../vital-signs/vital-signs.module").then(m => m.VitalSignsModule),
				data: {
					preload: true
				}
			},
			{
				path: "certificate-forms",
				loadChildren: () =>
					import("../../opd/opd-patient-info/certificate-and-forms/certificate-and-forms.module").then(
						m => m.CertificateAndFormsModule
					),
				data: {
					preload: true
				}
			},
			{
				path: "progress-note",
				loadChildren: () => import("../progress-note/progress-note.module").then(m => m.ProgressNoteModule),
				data: {
					preload: true
				}
			},
			{
				path: "or-request",
				loadChildren: () =>
					import("../../opd/opd-patient-info/orrequest/orrequest.module").then(m => m.OrrequestModule),
				data: {
					preload: true
				}
			},
			{
				path: "appointment",
				loadChildren: () =>
					import("../../opd/opd-patient-info/patient-appointment/patient-appointment.module").then(
						m => m.PatientAppointmentModule
					),
				data: {
					preload: true
				}
			},
			{
				path: "patient-management",
				loadChildren: () =>
					import("../patient-management/patient-management.module").then(m => m.PatientManagementModule),
				data: {
					preload: true
				}
			},
			{
				path: "reports",
				component: ReportsComponent
			},
      {
				path: "order-sheet",
				loadChildren: () =>
					import("../order-sheet/order-sheet.module").then(m => m.OrderSheetModule),
				data: {
					preload: true
				}
			},
      {
        path: "work-list",
        loadChildren: () =>
					import("../work-list/work-list.module").then(m => m.WorkListModule),
				data: {
					preload: true
				}
      },
      {
        path: "discharge-summary",
        loadChildren: () =>
					import("../discharge-summary/discharge-summary.module").then(m => m.DischargeSummaryModule),
				data: {
					preload: true
				}
      },
		]
	}
];

@NgModule({
	imports: [RouterModule.forChild(routes)],
	exports: [RouterModule]
})
export class IpdPatientDataRoutingModule {}
