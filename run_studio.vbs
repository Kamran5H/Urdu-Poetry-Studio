' Urdu 3D Post Studio — Silent background launcher (no console window)
Option Explicit
Dim WshShell, fso, q, appDir, py

q = Chr(34)
Set WshShell = CreateObject("WScript.Shell")
Set fso = CreateObject("Scripting.FileSystemObject")
appDir = fso.GetParentFolderName(WScript.ScriptFullName)
WshShell.CurrentDirectory = appDir

Dim localAppData, pyBaseDir, subFolder
localAppData = WshShell.ExpandEnvironmentStrings("%LOCALAPPDATA%")
pyBaseDir = localAppData & "\Programs\Python"
py = "pythonw.exe"
If fso.FolderExists(pyBaseDir) Then
    For Each subFolder In fso.GetFolder(pyBaseDir).SubFolders
        If fso.FileExists(subFolder.Path & "\pythonw.exe") Then
            py = subFolder.Path & "\pythonw.exe"
        End If
    Next
End If

WshShell.Run q & py & q & " " & q & appDir & "\launcher.py" & q, 0, False
