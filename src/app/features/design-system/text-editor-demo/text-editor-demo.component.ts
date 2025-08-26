import { CommonModule } from "@angular/common";
import { Component } from "@angular/core";
import { BlockInfoComponent } from "@ui/blocks/block-info/block-info.component";
import { InputTextEditorComponent } from "@ui/controls/input-text-editor/input-text-editor.component";

@Component({
	standalone: true,
	imports: [CommonModule, BlockInfoComponent, InputTextEditorComponent],
	selector: "app-text-editor-demo",
	templateUrl: "./text-editor-demo.component.html",
	styleUrls: ["./text-editor-demo.component.scss"]
})
export class TextEditorDemoComponent {
	editorConfig = {
		toolbar: [
			["bold", "italic", "underline", "strike"], // toggled buttons
			["blockquote", "code-block"],

			[{ header: 1 }, { header: 2 }], // custom button values
			[{ list: "ordered" }, { list: "bullet" }],
			[{ script: "sub" }, { script: "super" }], // superscript/subscript
			[{ indent: "-1" }, { indent: "+1" }], // outdent/indent
			[{ direction: "rtl" }], // text direction

			[{ size: ["small", false, "large", "huge"] }], // custom dropdown
			[{ header: [1, 2, 3, 4, 5, 6, false] }],

			[{ color: [] }, { background: [] }], // dropdown with defaults from theme
			[{ font: [] }],
			[{ align: [] }],

			["clean"], // remove formatting button

			["link", "image", "video"] // link and image, video
		]
	};
}
