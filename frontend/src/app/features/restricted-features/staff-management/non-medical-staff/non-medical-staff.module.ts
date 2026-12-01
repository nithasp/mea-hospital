import { CommonModule } from "@angular/common";
import { NgModule } from "@angular/core";
import { StaffAssignTableComponent } from "@shared/components/feature/staff-management/assign/staff-assign-block/staff-assign-table/staff-assign-table.component";
import { StaffManagementModule } from "@shared/components/feature/staff-management/staff-management.module";

import { NonMedicalStaffRoutingModule } from "./non-medical-staff-routing.module";

@NgModule({
	declarations: [],
	imports: [CommonModule, NonMedicalStaffRoutingModule, StaffManagementModule, StaffAssignTableComponent]
})
export class NonMedicalStaffModule {}
