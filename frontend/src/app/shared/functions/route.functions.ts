import { Routes } from "@angular/router";
import { StaffAssignInfoComponent } from "@shared/components/feature/staff-management/assign/staff-assign-info/staff-assign-info.component";
import { StaffAssignViewComponent } from "@shared/components/feature/staff-management/assign/staff-assign-view/staff-assign-view.component";
import { StaffBasicInfoComponent } from "@shared/components/feature/staff-management/basic-info/staff-basic-info/staff-basic-info.component";
import { StaffBasicInfoViewComponent } from "@shared/components/feature/staff-management/basic-info/staff-basic-info-view/staff-basic-info-view.component";
import { IdentificationInfoComponent } from "@shared/components/feature/staff-management/identifications/identification-info/identification-info.component";
import { IdentificationInfoViewComponent } from "@shared/components/feature/staff-management/identifications/identification-info-view/identification-info-view.component";
import { QualificationInfoComponent } from "@shared/components/feature/staff-management/qualifications/qualification-info/qualification-info.component";
import { QualificationInfoViewComponent } from "@shared/components/feature/staff-management/qualifications/qualification-info-view/qualification-info-view.component";
import { StaffManagementListComponent } from "@shared/components/feature/staff-management/staff-management-list.component";
import { ListingTileEnum } from "@shared/enums/listing-tile.enum";
import { StaffTypeEnum } from "@shared/enums/staff-type.enum";

export function getStaffManagementRoutes(
	writeAccessKy: string | undefined,
	staffType: StaffTypeEnum,
	listingTile: ListingTileEnum
): Routes {
	return [
		{
			path: "",
			pathMatch: "full",
			component: StaffManagementListComponent,
			data: {
				writeAccessKey: writeAccessKy,
				staffType: staffType,
				listingTile: listingTile
			}
		},
		{
			path: "add",
			data: {
				writeAccessKey: writeAccessKy,
				staffType: staffType,
				isViewMode: false
			},
			children: [
				{ path: "", pathMatch: "full", redirectTo: "basic-info" },
				{ path: "basic-info", component: StaffBasicInfoComponent }
			]
		},
		{
			path: "edit/:staffId",
			data: {
				writeAccessKey: writeAccessKy,
				staffType: staffType,
				isViewMode: false
			},
			children: [
				{ path: "", pathMatch: "full", redirectTo: "basic-info" },
				{ path: "basic-info", component: StaffBasicInfoComponent },
				{ path: "identification", component: IdentificationInfoComponent },
				{ path: "qualification", component: QualificationInfoComponent },
				{ path: "assign", component: StaffAssignInfoComponent }
			]
		},
		{
			path: "view/:staffId",
			data: {
				writeAccessKey: writeAccessKy,
				staffType: staffType,
				isViewMode: true
			},
			children: [
				{ path: "", pathMatch: "full", redirectTo: "basic-info" },
				{ path: "basic-info", component: StaffBasicInfoViewComponent },
				{ path: "identification", component: IdentificationInfoViewComponent },
				{ path: "qualification", component: QualificationInfoViewComponent },
				{ path: "assign", component: StaffAssignViewComponent }
			]
		},
		{
			path: "**",
			redirectTo: ""
		}
	];
}
