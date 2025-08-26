import { NgModule } from "@angular/core";
import { RouterModule, Routes } from "@angular/router";

import { AnesthetistNoteV2Component } from "./anesthetist-note-v2/anesthetist-note-v2.component";
import { NurseNoteComponent } from "./nurse-note/nurse-note.component";
import { PatientViewLayoutComponent } from "./patient-view-layout/patient-view-layout.component";
import { SurgeonNoteComponent } from "./surgeon-note/surgeon-note.component";
import { PatientViewBaseComponent } from "./patient-view-base/patient-view-base.component";
import { ReportsComponent } from "@shared/components/feature/lab-radiology-reports/reports.component";
import { PatientOrderModule } from "src/app/features/restricted-features/opd/opd-patient-info/patient-order/patient-order.module";

const routes: Routes = [
	{
		path: "",
		component: PatientViewLayoutComponent,
		children: [
			{
				path: "or-request",
				component: PatientViewBaseComponent
			},
      {
				path: "nurse-note",
				component: NurseNoteComponent
			},
			{
				path: "anesthetist-note",
				component: AnesthetistNoteV2Component
			},
			{
				path: "surgeon-note",
				component: SurgeonNoteComponent
			},
      {
        path: "examination-note",
        loadChildren: () =>
					import("../../../../opd/opd-patient-info/examination-note/examination-note.module").then(_m => _m.ExaminationNoteModule),
				data: {
					preload: true
				}
      },
      {
        path: "reports",
        component: ReportsComponent
      },
      {
				path: "patient-order",
				loadChildren: () => import("src/app/features/restricted-features/opd/opd-patient-info/patient-order/patient-order.module").then(m => m.PatientOrderModule),
				data: {
					preload: true
				}
			},
      {
				path: "patient-appointment",
				loadChildren: () =>
					import("src/app/features/restricted-features/opd/opd-patient-info/patient-appointment/patient-appointment.module").then(m => m.PatientAppointmentModule),
				data: {
					preload: true
				}
			},
      {
        path: "**",
		    redirectTo: "or-request"
      }
		]
	}
];

@NgModule({
	imports: [RouterModule.forChild(routes)],
	exports: [RouterModule]
})
export class PatientViewRouterModule {}
