import { NgModule } from "@angular/core";
import { RouterModule, Routes } from "@angular/router";
import { ReportsComponent } from "@shared/components/feature/lab-radiology-reports/reports.component";
import { ReportsModule } from "@shared/components/feature/lab-radiology-reports/reports.module";

import { CheckedInComponent } from "./checked-in/checked-in.component";
import { ProcessComponent } from "./process/process.component";
import { ViewPatientDetailsComponent } from "./view-patient-details/view-patient-details.component";
import { ViewPatientDetailsLayoutComponent } from "./view-patient-details-layout/view-patient-details-layout.component";
import { PatientInvestigationComponent } from "./patient-investigation.component";
import { VisitSummaryBaseComponent } from "../../radiology/shared/visit-summary-base/visit-summary-base.component";
import { VisitSummaryComponent } from "../../opd/opd-patient-info/visit-summary/visit-summary.component";
import { PatientOrderBaseComponent } from "../../radiology/shared/patient-order-base/patient-order-base.component";

const routes: Routes = [
	{
		path: "",
		pathMatch: "full",
		redirectTo: "all-patient"
	},
	{
		path: "all-patient",
		component: PatientInvestigationComponent,
		children: [
			{
				path: "",
				pathMatch: "full",
				redirectTo: "checkedin"
			},
			{
				path: "checkedin",
				component: CheckedInComponent
			},
			{
				path: "process",
				component: ProcessComponent
			}
		]
	},
	{
		path: "detail/:id",
		component: ViewPatientDetailsLayoutComponent,
		children: [
			{
				path: "",
				component: ViewPatientDetailsComponent
			},
			{
				path: "report/:patientId",
				component: ReportsComponent
			},
			{
				path: "patient-order",
				component:  PatientOrderBaseComponent,
				children: [
					{
						path: "opd",
						loadChildren: () =>
							import("../../opd/opd-patient-info/patient-order/patient-order.module").then(m => m.PatientOrderModule),
						data: {
							source_module: "lab-report",
							preload: true
						}
					},
					{
						path: "ipd",
						loadChildren: () => import("../../ipd/order-sheet/order-sheet.module").then(m => m.OrderSheetModule),
						data: {
							source_module: "lab-report",
							preload: true
						}
					}
				]
			},
			{
				path: "visit-summary",
				component:  VisitSummaryBaseComponent,
				children: [
					{
						path: "opd",
						component: VisitSummaryComponent,
						data: {
							isViewOnly: true
						}
					},
					{
						path: "ipd",
						loadChildren: () => import("../../ipd/admission-note/initial-patient-assessment-form/initial-patient-assessment-form.module").then(m => m.InitialPatientAssessmentFormModule),
						data: {
							preload: true,
							isViewOnly: true
						}
					}
				]
			}
		]
	}
];

@NgModule({
	imports: [RouterModule.forChild(routes), ReportsModule],
	exports: [RouterModule]
})
export class PatientInvestigationRoutingModule {}
