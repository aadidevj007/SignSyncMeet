Devansh Integration - Attribution and Mapping Files

This directory contains mapping files for the Devansh adapter, which integrates
semantics from the Devansh-47/Sign-Language-To-Text-and-Speech-Conversion repository.

Attribution:
- Repository: https://github.com/Devansh-47/Sign-Language-To-Text-and-Speech-Conversion
- Approach: Rule-based gesture classification using hand shape analysis
- Integration: We map MediaPipe hand landmarks to Devansh's gesture semantics

Files:
- handshape_mapping.json: Maps handshape states (fist, open, point, V, L, OK, etc.) to letters
- phrase_templates.json: Sequence templates for common phrases (hello, yes, no, thank you, etc.)

Note: We do not bundle the Devansh repository code. This is an adapter that implements
compatible semantics using our MediaPipe landmark pipeline.

