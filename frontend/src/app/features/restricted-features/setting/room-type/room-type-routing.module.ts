import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { RoomTypeComponent } from './room-type.component';
import { RoomTypeListComponent } from './room-type-list/room-type-list.component';

const routes: Routes = [
	{
		path: "",
		component: RoomTypeComponent,
		children: [
			{
				path: "",
				pathMatch: "full",
				redirectTo: ""
			},
			{
				path: "",
				component: RoomTypeListComponent
			}
		]
	}
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule]
})
export class RoomTypeRoutingModule { }
