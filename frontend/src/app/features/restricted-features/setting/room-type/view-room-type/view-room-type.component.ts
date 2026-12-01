import { Component, EventEmitter, Output, ViewChild } from '@angular/core';
import { DrawerComponent } from '@ui/drawer/drawer.component';
import { RoomTypeViewModal } from '../../core/models/views/roomType.view';
import { StatusEnum } from '@ui/shared-resources/enum/status.enum';

@Component({
  selector: 'app-view-room-type',
  templateUrl: './view-room-type.component.html',
  styleUrls: ['./view-room-type.component.scss']
})
export class ViewRoomTypeComponent {

  @ViewChild("roomTypeDrawer") roomTypeDrawer: DrawerComponent;
  @Output() drawerActionButtons: EventEmitter<{
		actionType: string;
		viewModalData: RoomTypeViewModal;
	}> = new EventEmitter<{ actionType: string; viewModalData: RoomTypeViewModal }>();

  public statusEnum = StatusEnum;
	public viewModalData: RoomTypeViewModal;
	public showEdit: boolean = true;
	public showDelete: boolean = false;

  public actionButtonEvent(type: string) {
		this.drawerActionButtons.emit({ actionType: type, viewModalData: this.viewModalData });
	}

  public toggleDrawer() {
		this.roomTypeDrawer.toggle();
	}

}
