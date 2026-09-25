' Urdu 3D Post Studio — Silent background launcher (no console window)
Option Explicit
Dim WshShell, fso, q, appDir, py

q = Chr(34)
Set WshShell = CreateObject("WScript.Shell")
Set fso = CreateObject("Scripting.FileSystemObject")
appDir = fso.GetParentFolderName(WScript.ScriptFullName)
WshShell.CurrentDirectory = appDir

py = "C:\Users\chkam\AppData\Local\Programs\Python\Python314\pythonw.exe"
If Not fso.FileExists(py) Then py = "pythonw.exe"

WshShell.Run q & py & q & " " & q & appDir & "\launcher.py" & q, 0, False
