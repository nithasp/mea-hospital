import { NgModule } from "@angular/core";
import { RouterModule, Routes } from "@angular/router";
import { ReportsComponent } from "@shared/components/feature/lab-radiology-reports/reports.component";

import { ReportComponent } from "./report/report.component";
import { RadiologyReportComponent } from "./view-patient-details/radiology-report/radiology-report.component";
import { ViewPatientDetailsComponent } from "./view-patient-details/view-patient-details.component";
import { VisitSummaryComponent } from "../../opd/opd-patient-info/visit-summary/visit-summary.component";
import { VisitSummaryBaseComponent } from "../shared/visit-summary-base/visit-summary-base.component";
import { PatientOrderBaseComponent } from "../shared/patient-order-base/patient-order-base.component";

const routes: Routes = [
	{
		path: "",
		pathMatch: "full",
		component: ReportComponent
	},
	{
		path: "detail/:id",
		component: ViewPatientDetailsComponent,
		children: [
			{
				path: "",
				component: RadiologyReportComponent
			},
			{ path: "report/:patientId", component: ReportsComponent },
			{
				path: "patient-order",
				component:  PatientOrderBaseComponent,
				children: [
					{
						path: "opd",
						loadChildren: () =>
							import("../../opd/opd-patient-info/patient-order/patient-order.module").then(m => m.PatientOrderModule),
						data: {
							source_module: "radiology-report",
							preload: true
						}
					},
					{
						path: "ipd",
						loadChildren: () => import("../../ipd/order-sheet/order-sheet.module").then(m => m.OrderSheetModule),
						data: {
							source_module: "radiology-report",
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
	imports: [RouterModule.forChild(routes)],
	exports: [RouterModule]
})
export class ReportInvestigationRoutingModule {}
