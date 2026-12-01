import { AppointmentListComponent } from "src/app/features/restricted-features/registration/patient-list/appointment-list/appointment-list.component";
import { CheckedInListComponent } from "src/app/features/restricted-features/registration/patient-list/checked-in-list/checked-in-list.component";
import { CompletedListComponent } from "src/app/features/restricted-features/registration/patient-list/completed-list/completed-list.component";
import { CreateVisitWrapperComponent } from "src/app/features/restricted-features/registration/patient-list/register-patient/create-visit-wrapper/create-visit-wrapper.component";

import { NgModule } from "@angular/core";
import { RouterModule, Routes } from "@angular/router";
import { DeadPatientGuard } from "@shared/guards/dead-patient.guard";

import { CheckPatientComponent } from "./kiosk-registration/check-patient/check-patient.component";
import { GuideSlipPatientComponent } from "./kiosk-registration/guide-slip-patient/guide-slip-patient.component";
import { InformationPatientComponent } from "./kiosk-registration/information-patient/information-patient.component";
import { NotFoundPatientComponent } from "./kiosk-registration/not-found-patient/not-found-patient.component";
import { MassAddComponent } from "./mass-add/mass-add.component";
import { MassAddListComponent } from "./mass-add-list/mass-add-list.component";
import { RegisterPatientComponent } from "./register-patient/register-patient.component";
import { RegisteredPatientListComponent } from "./registered-patient-list/registered-patient-list.component";
import { ViewPatientComponent } from "./view-patient/view-patient.component";
import { PatientListMainComponent } from "./patient-list-main.component";

const routes: Routes = [
	{
		path: "",
		component: PatientListMainComponent,
		children: [
			{
				path: "",
				pathMatch: "full",
				redirectTo: "patients"
			},
			{
				path: "patients",
				pathMatch: "full",
				component: RegisteredPatientListComponent
			},
			{
				path: "appointment",
				pathMatch: "full",
				component: AppointmentListComponent
			},
			{
				path: "checked-in",
				pathMatch: "full",
				component: CheckedInListComponent
			},
			{
				path: "completed",
				pathMatch: "full",
				component: CompletedListComponent
			}
		]
	},
	{
		path: "register-patient",
		component: RegisterPatientComponent
	},
	{
		path: "register-patient/started",
		component: CheckPatientComponent
	},
	{
		path: "register-patient/started/notfound",
		component: NotFoundPatientComponent
	},
	{
		path: "register-patient/started/guide-slip",
		component: GuideSlipPatientComponent
	},
	{
		path: "register-patient/started/information",
		component: InformationPatientComponent
	},
	{
		path: ":patientId/create-visit",
		component: CreateVisitWrapperComponent,
	},
	{
		path: ":patientId/appointments/:appointmentId/create-visit",
		component: CreateVisitWrapperComponent,
		data: {
			isAppointmentVisit: true,
      isNewDate: true
		},
	},
	{
		path: ":patientId/appointments/:appointmentId/view-visit",
		component: CreateVisitWrapperComponent,
		data: {
			isAppointmentVisit: true,
			isEditVisit: true,
			isViewVisit: true
		},
	},
	{
		path: ":patientId/visit/:visitId/view-visit",
		component: CreateVisitWrapperComponent,
		data: {
			isAppointmentVisit: true,
			isEditVisit: true,
			isViewVisit: true
		},
	},
	{
		path: ":patientId/visit/:visitId/edit-visit",
		component: CreateVisitWrapperComponent,
		data: {
			isEditVisit: true,
		},
	},
  {
		path: ":patientId/visit/:visitId/edit-payer-plan",
		component: CreateVisitWrapperComponent,
		data: {
      isEditPlan : true,
		},
	},
	{
		path: ":patientId/view-visit",
		component: CreateVisitWrapperComponent,
		data: {
			isEditVisit: true,
			isViewVisit: true
		},
	},
	{
		path: "mass-add",
		component: MassAddListComponent
	},
	{
		path: "mass-add/:batchId/visit",
		component: MassAddComponent
	},
	{
		path: ":patientId/view",
		component: ViewPatientComponent
	},
	{
		path: ":patientId/edit",
		component: RegisterPatientComponent
	},
	{
		path: "**",
		redirectTo: "patients"
	}
];

@NgModule({
	imports: [RouterModule.forChild(routes)],
	exports: [RouterModule]
})
export class PatientListRoutingModule {}
