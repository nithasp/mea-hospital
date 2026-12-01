import Quill, { StringMap } from "quill";

import { CommonModule } from "@angular/common";
import { AfterViewInit, Component, EventEmitter, Input, OnChanges, Output, SimpleChanges } from "@angular/core";
import { BaseControlComponent } from "@ui/shared-resources/components/base-control.component";

@Component({
	selector: "app-input-text-editor",
	standalone: true,
	imports: [CommonModule],
	templateUrl: "./input-text-editor.component.html",
	styleUrls: ["./input-text-editor.component.scss"]
})
export class InputTextEditorComponent extends BaseControlComponent implements OnChanges, AfterViewInit {
	@Input() editNote = false;
	@Input() isMaxHeight = false;
	@Input() width = "355px";
	@Input() editorModulesConfig?: StringMap | undefined;
	@Input() value?: string | null;
	@Output() contentChange = new EventEmitter<string>();

	private editor: Quill;

	override ngOnChanges(changes: SimpleChanges) {
		super.ngOnChanges(changes);
		if (changes["editNote"] && this.editor?.root) {
			this.editor.root.innerHTML = this.control.value || "";
		}
		if (changes["placeholder"] && this.editor?.root) {
			this.editor.root.dataset["placeholder"] = this.placeholder as string;
		}
		if (changes["value"]) {
			this.editor.root.innerHTML = this.control.value || "";
		}
	}

	ngAfterViewInit() {
		setTimeout(() => {
			this.initEditor();
		});
	}

	private initEditor() {
		this.editor = new Quill(".quill-editor", {
			modules: this.editorModulesConfig || {
				toolbar: [
					[{ header: [1, 2, 3, 4, 5, 6, false] }],
					["bold", "italic", "underline", "strike"],
					// ["blockquote", "code-block"],
					// [{ header: 1 }, { header: 2 }],
					[{ list: "ordered" }, { list: "bullet" }],
					// [{ script: "sub" }, { script: "super" }],
					[{ indent: "-1" }, { indent: "+1" }],
					// [{ direction: "rtl" }],
					[{ size: ["small", false, "large", "huge"] }],
					[{ color: [] }, { background: [] }],
					// [{ font: [] }],
					[{ align: [] }],
					["clean"]
				]
			},
			placeholder: this.placeholder as string,
			theme: "snow"
		});

		this.editor.on("text-change", () => {
			const html = this.editor.root.innerHTML;
			this.onContentChange(html);
		});
		this.editor.root.innerHTML = this.control.value || "";
	}

	onContentChange(content: string) {
		this.control.setValue(content);
		this.contentChange.emit(content);
	}
}
