import { FunctionalAreaViewModel, SubOperationalAreaViewModel } from "@shared/models/view/operational-area-view.model";

export class OperationalAreaAccessItemsPayload {
	id: string;
	isReadAccess: boolean;
	isWriteAccess: boolean;

	static mapFromViewModel(viewData: SubOperationalAreaViewModel): OperationalAreaAccessItemsPayload {
		const payload = new OperationalAreaAccessItemsPayload();
		payload.id = viewData.id;
		payload.isReadAccess = viewData.isReadAccess;
		payload.isWriteAccess = viewData.isWriteAccess;
		return payload;
	}
}

export class OperationalAreaUserAccessPayload {
	id: string;
	tileId: string;
	oaId: string;
	isViewAccess: boolean;
	isEditAccess: boolean;
	isCreateAccess: boolean;
	isHideAccess: boolean;
	isPrintAccess: boolean;
	isSearchAccess: boolean;
	isDeleteAccess: boolean;

	static mapForPayload(data: FunctionalAreaViewModel, oaId: string, subOaId: string): OperationalAreaUserAccessPayload {
		const payload = new OperationalAreaUserAccessPayload();
		payload.id = data.id;
		payload.oaId = oaId;
		payload.tileId = subOaId;
		payload.isViewAccess = data.config["isViewAccess"] || false;
		payload.isEditAccess = data.config["isEditAccess"] || false;
		payload.isPrintAccess = data.config["isPrintAccess"] || false;
		payload.isSearchAccess = data.config["isSearchAccess"] || false;
		payload.isDeleteAccess = data.config["isDeleteAccess"] || false;
		return payload;
	}
}
