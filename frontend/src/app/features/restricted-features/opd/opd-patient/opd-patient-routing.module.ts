import { NgModule } from "@angular/core";
import { RouterModule, Routes } from "@angular/router";
import { OpdListTypeEnum } from "@shared/enums/listing-tab-type.enum";
import { ListingTileEnum } from "@shared/enums/listing-tile.enum";

import { OpdPatientListComponent } from "./opd-patient-list/opd-patient-list.component";
import { OpdPatientListWrapperComponent } from "./opd-patient-list-wrapper.component";

const routes: Routes = [
	{
		path: "",
		component: OpdPatientListWrapperComponent,
		children: [
			{
				path: "",
				pathMatch: "full",
				redirectTo: "all-patients"
			},
			{
				path: "all-patients",
				component: OpdPatientListComponent,
				data: {
					listingType: OpdListTypeEnum.ALL_PATIENTS,
					listingTileEnum: ListingTileEnum.OPD_PATIENT_ALL_PATIENTS_TODAY
				}
			},
			{
				path: "pending",
				component: OpdPatientListComponent,
				data: {
					listingType: OpdListTypeEnum.PENDING,
					listingTileEnum: ListingTileEnum.OPD_PATIENT_PENDING
				}
			},
			{
				path: "check-in",
				component: OpdPatientListComponent,
				data: {
					listingType: OpdListTypeEnum.CHECK_IN,
					listingTileEnum: ListingTileEnum.OPD_PATIENT_CHECKED_IN
				}
			},
			{
				path: "in-progress",
				component: OpdPatientListComponent,
				data: {
					listingType: OpdListTypeEnum.IN_PROGRESS,
					listingTileEnum: ListingTileEnum.OPD_PATIENT_IN_PROGRESS
				}
			},
			{
				path: "waiting-complete",
				component: OpdPatientListComponent,
				data: {
					listingType: OpdListTypeEnum.WAITING_COMPLETE,
					listingTileEnum: ListingTileEnum.OPD_PATIENT_WAITING_COMPLETE
				}
			},
			{
				path: "completed",
				component: OpdPatientListComponent,
				data: {
					listingType: OpdListTypeEnum.COMPLETED,
					listingTileEnum: ListingTileEnum.OPD_PATIENT_COMPLETED
				}
			}
		]
	}
];

@NgModule({
	imports: [RouterModule.forChild(routes)],
	exports: [RouterModule]
})
export class OpdPatientRoutingModule {}
